import {
  BadGatewayException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';

interface CloudinaryResource {
  public_id: string;
  secure_url: string;
  width: number;
  height: number;
}

interface CloudinaryResourcesResponse {
  resources: CloudinaryResource[];
  next_cursor?: string;
}

function isCloudinaryResource(value: unknown): value is CloudinaryResource {
  return (
    typeof value === 'object' &&
    value !== null &&
    'public_id' in value &&
    typeof value.public_id === 'string' &&
    'secure_url' in value &&
    typeof value.secure_url === 'string' &&
    'width' in value &&
    typeof value.width === 'number' &&
    'height' in value &&
    typeof value.height === 'number'
  );
}

function isCloudinaryResourcesResponse(
  value: unknown,
): value is CloudinaryResourcesResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'resources' in value &&
    Array.isArray(value.resources) &&
    value.resources.every(isCloudinaryResource) &&
    (!('next_cursor' in value) ||
      typeof value.next_cursor === 'string' ||
      value.next_cursor === undefined)
  );
}

@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);

  constructor() {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      throw new InternalServerErrorException({
        code: 'CLOUDINARY_NOT_CONFIGURED',
        message: 'Cloudinary is not properly configured.',
      });
    }

    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
    });
  }

  generateUploadSignature(folder: string) {
    const timestamp = Math.round(Date.now() / 1000);

    const signature = cloudinary.utils.api_sign_request(
      {
        timestamp,
        folder,
      },
      process.env.CLOUDINARY_API_SECRET!,
    );

    return {
      timestamp,
      signature,
      apiKey: process.env.CLOUDINARY_API_KEY!,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
      folder,
    };
  }

  async listImages(folder: string, nextCursor?: string) {
    let result: unknown;
    try {
      result = await cloudinary.api.resources({
        type: 'upload',
        prefix: folder,
        max_results: 30,
        next_cursor: nextCursor,
      });
    } catch (error: unknown) {
      const status =
        typeof error === 'object' &&
        error !== null &&
        'http_code' in error &&
        typeof error.http_code === 'number'
          ? error.http_code
          : undefined;
      const code =
        status === 401
          ? 'CLOUDINARY_AUTH_FAILED'
          : status === 403
            ? 'CLOUDINARY_ACCESS_DENIED'
            : 'CLOUDINARY_MEDIA_LIBRARY_FAILED';
      const message =
        status === 401
          ? 'Cloudinary rejected the API credentials. Verify CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET on the API host.'
          : status === 403
            ? 'Cloudinary denied access to the media library. Check that the API key can list resources.'
            : status
              ? `Cloudinary returned HTTP ${status} while loading the media library. Check the API host logs.`
              : 'Could not reach Cloudinary while loading the media library. Check API host connectivity and logs.';

      this.logger.error(
        `Cloudinary media-library request failed${status ? ` (HTTP ${status})` : ''}.`,
      );
      throw new BadGatewayException({ code, message });
    }

    if (!isCloudinaryResourcesResponse(result)) {
      throw new BadGatewayException({
        code: 'CLOUDINARY_INVALID_RESPONSE',
        message:
          'Cloudinary returned an invalid media-library response. Check the API host logs.',
      });
    }

    return {
      images: result.resources.map((resource) => ({
        publicId: resource.public_id,
        url: resource.secure_url,
        width: resource.width,
        height: resource.height,
      })),
      nextCursor: result.next_cursor ?? null,
    };
  }

  async deleteImage(publicId: string) {
    return cloudinary.uploader.destroy(publicId);
  }
}
