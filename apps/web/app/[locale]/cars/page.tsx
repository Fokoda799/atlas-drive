import { CarsPage } from "@/components/cars/cars-page";
import { GetCarsParams } from "@/lib/types";
import { getCars } from "@/lib/api/cars";
import { SimpleNavbar } from "@/components/layouts/simple-navbar";
import { SimpleFooter } from "@/components/layouts/simple-footer";

interface CarsRouteProps {
  searchParams: Promise<GetCarsParams>;
}

export default async function Page({ searchParams }: CarsRouteProps) {
  const params = await searchParams;
  const cars = await getCars({
    pickupAt: params.pickupAt,
    returnAt: params.returnAt,
  });

  return (
    <>
      <SimpleNavbar />
      <main>
        <CarsPage cars={cars.data} meta={cars.meta} initialSearch={params} />
      </main>
      <SimpleFooter />
    </>
  );
}
