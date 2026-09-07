// Turns a source image + a pixel-rectangle from react-easy-crop into a real
// File — same shape the rest of the upload pipeline already expects from a
// plain <input type="file">, so nothing downstream needs to know a crop
// even happened.

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    // Needed so canvas.toBlob() below doesn't throw on a remote (Cloudinary)
    // image. Reading pixel data back out of a canvas is blocked by the
    // browser unless the image was loaded with CORS — Cloudinary sends the
    // right headers for this by default, so it should just work.
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Couldn't load the image for cropping."));
    img.src = src;
  });
}

export async function getCroppedImageFile(
  imageSrc: string,
  pixelCrop: CropRect,
  fileName: string,
  mimeType = "image/jpeg",
): Promise<File> {
  const image = await loadImage(imageSrc);

  const canvas = document.createElement("canvas");
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas isn't supported in this browser.");

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height,
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Couldn't process the cropped image."));
          return;
        }
        resolve(new File([blob], fileName, { type: mimeType }));
      },
      mimeType,
      0.92, // good balance of file size vs sharpness for car photos
    );
  });
}
