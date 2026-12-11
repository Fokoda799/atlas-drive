import { SimpleFooter } from "@/components/layouts/simple-footer";
import { SimpleNavbar } from "@/components/layouts/simple-navbar";
import { ReservationPage } from "@/components/reservations/reservation-page";
import { getCarById } from "@/lib/api/cars";
import { getCarForReservation } from "@/lib/api/reservations";
import type { Metadata } from "next";
import type { DeliveryCitySlug, DeliveryType } from "@/lib/locations";

interface ReserveRouteProps {
  searchParams: Promise<{
    carId?: string;
    pickupCity?: DeliveryCitySlug;
    location?: DeliveryCitySlug;
    pickupAt?: string;
    returnAt?: string;
    delivery?: string;
  }>;
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function Page({ searchParams }: ReserveRouteProps) {
  const params = await searchParams;

  if (!params.carId) return null;

  const car = await getCarForReservation(params.carId).catch(() => null);

  return (
    <>
      <SimpleNavbar />
      <main className="flex min-h-screen flex-col items-center justify-center">
        <ReservationPage
          car={car}
          searchParams={{
            pickupCity: params.pickupCity ?? params.location ?? null,
            pickupAt: params.pickupAt ?? null,
            returnAt: params.returnAt ?? null,
            delivery: params.delivery === "airport" || params.delivery === "address"
              ? params.delivery as DeliveryType
              : null,
          }}
        />
      </main>
      <SimpleFooter />
    </>
  );
}
