import { BadGatewayException } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryService } from './cloudinary.service';

describe('CloudinaryService media library errors', () => {
  let service: CloudinaryService;

  beforeEach(() => {
    process.env.CLOUDINARY_CLOUD_NAME = 'test-cloud';
    process.env.CLOUDINARY_API_KEY = 'test-key';
    process.env.CLOUDINARY_API_SECRET = 'test-secret';
    service = new CloudinaryService();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each([
    [
      Object.assign(new Error('unauthorized'), { http_code: 401 }),
      'CLOUDINARY_AUTH_FAILED',
      'Cloudinary rejected the API credentials. Verify CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET on the API host.',
    ],
    [
      Object.assign(new Error('forbidden'), { http_code: 403 }),
      'CLOUDINARY_ACCESS_DENIED',
      'Cloudinary denied access to the media library. Check that the API key can list resources.',
    ],
    [
      new Error('network failure'),
      'CLOUDINARY_MEDIA_LIBRARY_FAILED',
      'Could not reach Cloudinary while loading the media library. Check API host connectivity and logs.',
    ],
  ])(
    'returns actionable errors for Cloudinary failures',
    async (failure, code, message) => {
      jest.spyOn(cloudinary.api, 'resources').mockRejectedValue(failure);

      await expect(
        service.listImages('kelvo-cars/cars/'),
      ).rejects.toMatchObject({
        response: { code, message },
        status: 502,
      } satisfies Partial<BadGatewayException>);
    },
  );
});
