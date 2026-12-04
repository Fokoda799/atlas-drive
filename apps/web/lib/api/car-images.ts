import { apiFetch } from "@/lib/api/api-fetch";
import { CarImageKind, ReservationCarImage } from "@/lib/types";

export interface UploadSignature {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  folder: string;
}

export interface CreateCarImagePayload {
  url: string;
  publicId: string;
  position?: number;
  kind?: CarImageKind;
  isIllustrative?: boolean;
}

export interface UpdateCarImagePayload {
  position: number;
  kind?: CarImageKind;
  isIllustrative?: boolean;
}

export async function getImageUploadSignature(carId: string): Promise<UploadSignature> {
  const response = await apiFetch<UploadSignature>(`/cars/${carId}/images/signature`);
  return response.data;
}

export async function createCarImage(carId: string, payload: CreateCarImagePayload): Promise<ReservationCarImage> {
  const response = await apiFetch<ReservationCarImage>(`/cars/${carId}/images`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return response.data;
}

export async function updateCarImage(
  carId: string,
  imageId: string,
  payload: UpdateCarImagePayload,
): Promise<ReservationCarImage> {
  const response = await apiFetch<ReservationCarImage>(`/cars/${carId}/images/${imageId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return response.data;
}

export async function deleteCarImage(carId: string, imageId: string): Promise<void> {
  await apiFetch(`/cars/${carId}/images/${imageId}`, { method: "DELETE" });
}

// Uploads a file directly to Cloudinary using a backend-issued signature —
// the API secret never touches the client. ASSUMPTION: this matches the
// standard Cloudinary signed-upload param set; adjust field names here if
// generateUploadSignature() actually returns something different.
export async function uploadToCloudinary(file: File, signature: UploadSignature): Promise<{ url: string; publicId: string }> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", signature.apiKey);
  formData.append("timestamp", String(signature.timestamp));
  formData.append("signature", signature.signature);
  formData.append("folder", signature.folder);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) throw new Error("Cloudinary upload failed");

  const data = await response.json();
  return { url: data.secure_url, publicId: data.public_id };
}
