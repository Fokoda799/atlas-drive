"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { CarForm } from "@/components/admin/car-form";
import { ErrorState } from "@/components/admin/error-state";
import { getAdminCarById, getCarById } from "@/lib/api/cars";
import { AdminCarDto, PublicCarDto } from "@/lib/types";

export default function EditCarPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [car, setCar] =
    useState<AdminCarDto | null>(null);

  const [status, setStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");

  useEffect(() => {
    getAdminCarById(id)
      .then((result) => {
        if (!result) {
          setStatus("error");
          return;
        }

        setCar(result);
        setStatus("ready");
      })
      .catch(() => {
        setStatus("error");
      });
  }, [id]);

  async function handleSubmit(carId: string) {
    router.push(`/admin-panel/cars/${carId}`);
  }

  if (status === "loading") {
    return (
      <div className="h-64 animate-pulse rounded-xl bg-muted" />
    );
  }

  if (status === "error" || !car) {
    return (
      <ErrorState message="Unable to load this car." />
    );
  }

  return (
    <div className="flex w-full flex-col justify-center space-y-8">
      <h2 className="mb-6 text-lg font-semibold text-foreground">
        Edit {car.brand} {car.model}
      </h2>

      <CarForm
        mode="edit"
        initialCar={car}
        initialValues={{
          registrationNumber:
            car.registrationNumber,

          brand: car.brand,
          model: car.model,
          year: car.year ?? undefined,
          slug: car.slug,
          descriptionFr: car.descriptionFr ?? "",
          descriptionEn: car.descriptionEn ?? "",
          descriptionAr: car.descriptionAr ?? "",

          category: car.category,
          transmission: car.transmission,
          fuelType: car.fuelType,

          seats: car.seats,
          doors: car.doors,
          currentMileage:
            car.currentMileage ?? undefined,

          /*
           * Use the actual values from your PublicCarDto
           * if these fields exist there.
           */
          basePricePerDay:
            car.basePricePerDay ?? undefined,

          markupRate:
            car.markupRate ?? undefined,
        }}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
