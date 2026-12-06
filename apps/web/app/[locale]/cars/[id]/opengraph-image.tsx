import { ImageResponse } from "next/og";
import { getCarById } from "@/lib/api/cars";
import type { PublicCarDto } from "@/lib/types";

export const alt = "Kelvo Cars vehicle";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function latinText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E]/g, "")
    .trim();
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { id } = await params;
  let car: PublicCarDto | null = null;
  try {
    car = await getCarById(id);
  } catch (error) {
    console.error("Could not load car data for its Open Graph image.", error);
  }

  const realPhoto = car?.images
    ?.filter((image) => (image.kind ?? "PHOTO") === "PHOTO" && !(image.isIllustrative ?? false))
    .sort((a, b) => a.position - b.position)[0];
  const cutout = car?.images
    ?.filter((image) => image.kind === "CUTOUT")
    .sort((a, b) => a.position - b.position)[0];
  const brand = latinText(car?.brand ?? "") || "Car rental";
  const model = latinText(car?.model ?? "");
  const name = `${brand}${model ? ` ${model}` : ""}${car?.year ? ` ${car.year}` : ""}`;
  const image = realPhoto?.url ?? cutout?.url;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          position: "relative",
          width: "100%",
          height: "100%",
          overflow: "hidden",
          background: "#0A0F16",
          color: "#F2F4F6",
          fontFamily: "Arial, sans-serif",
        }}
      >
        {realPhoto && (
          <img
            src={realPhoto.url}
            alt=""
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.18,
            }}
          />
        )}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            position: "relative",
            zIndex: 1,
            width: "100%",
            padding: "58px 72px 64px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "flex", color: "#F28C28", fontSize: 24, letterSpacing: 4 }}>
              KELVO CARS
            </div>
            <div style={{ display: "flex", fontSize: 54, fontWeight: 600, lineHeight: 1.1 }}>
              {name}
            </div>
            {car && (
              <div style={{ display: "flex", color: "#9AA5B3", fontSize: 30 }}>
                {car.pricePerDay} MAD / day
              </div>
            )}
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", position: "relative", height: 230 }}>
            {image ? (
              <img
                src={image}
                alt=""
                style={{
                  position: "absolute",
                  bottom: 10,
                  left: 0,
                  width: "70%",
                  height: 220,
                  objectFit: "contain",
                }}
              />
            ) : (
              <svg
                width="620"
                height="210"
                viewBox="0 0 320 122"
                fill="none"
                stroke="#F2F4F6"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ position: "absolute", bottom: 8, left: 0 }}
              >
                <path d="M24 88V72Q24 62 36 60L74 54L104 30Q108 26 114 26H196Q204 26 210 32L232 54L284 60Q298 62 298 76V88" />
                <path d="M24 88H56M108 88H212M264 88H298" />
                <circle cx="82" cy="90" r="19" />
                <circle cx="238" cy="90" r="19" />
              </svg>
            )}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                height: 5,
                backgroundImage: "repeating-linear-gradient(to right,#F28C28 0 14px,transparent 14px 26px)",
              }}
            />
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
