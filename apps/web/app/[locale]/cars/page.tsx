import { CarsPage } from "@/components/cars/cars-page";
import { GetCarsParams } from "@/lib/types";
import { getCarFilters, getCars } from "@/lib/api/cars";
import { SimpleNavbar } from "@/components/layouts/simple-navbar";
import { SimpleFooter } from "@/components/layouts/simple-footer";

interface CarsRouteProps {
  searchParams: Promise<GetCarsParams>;
}

export default async function Page({ searchParams }: CarsRouteProps) {
  const params = await searchParams;
   const [cars, filterOptions] = await Promise.all([
    getCars(params),
    getCarFilters(),
  ]);

  console.log("Cars data:", filterOptions);

  return (
    <>
      <SimpleNavbar />
      <main>
        <CarsPage cars={cars.data} meta={cars.meta} initialSearch={params} filterOptions={filterOptions} />
      </main>
      <SimpleFooter />
    </>
  );
}
