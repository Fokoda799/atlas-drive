import { SimpleFooter } from "@/components/layouts/simple-footer";
import { SimpleNavbar } from "@/components/layouts/simple-navbar";
import { ReservationPage } from "@/components/reservations/reservation-page";

interface ReserveRouteProps {
  searchParams: Promise<{
    carId?: string;
    pickupCity?: string;
    pickupAt?: string;
    returnAt?: string;
  }>;
}

export default async function Page({ searchParams }: ReserveRouteProps) {
  const params = await searchParams;

  return (
    <>
      <SimpleNavbar />
      <main className="flex min-h-screen flex-col items-center justify-center">
        <ReservationPage
          searchParams={{
            carId: params.carId ?? null,
            pickupCity: params.pickupCity ?? null,
            pickupAt: params.pickupAt ?? null,
            returnAt: params.returnAt ?? null,
          }}
        />
      </main>
      <SimpleFooter />
    </>
  );
}
