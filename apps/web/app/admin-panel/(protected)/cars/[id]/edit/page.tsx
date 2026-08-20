"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { CarForm } from "@/components/admin/car-form";
import { ErrorState } from "@/components/admin/error-state";
import { getCarById, updateCar } from "@/lib/api/cars";
import { PublicCarDto, UpdateCarPayload } from "@/lib/types";

export default function EditCarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [car, setCar] = useState<PublicCarDto | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    getCarById(id)
      .then((result) => {
        if (!result) {
          setStatus("error");
          return;
        }
        setCar(result);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, [id]);

  async function handleSubmit(payload: UpdateCarPayload) {
    await updateCar(id, payload);
    router.push(`/admin-panel/cars/${id}`);
  }

  if (status === "loading") return <div className="h-64 animate-pulse rounded-xl bg-muted" />;
  if (status === "error" || !car) return <ErrorState message="Unable to load this car." />;

  return (
    <div className="w-full space-y-8 flex flex-col justify-center border border-amber-500">
      <h2 className="mb-6 text-lg font-semibold text-foreground">
        Edit {car.brand} {car.model}
      </h2>
      <CarForm
        mode="edit"
        initialValues={{
          brand: car.brand,
          model: car.model,
          year: car.year ?? undefined,
          transmission: car.transmission,
          fuelType: car.fuelType,
          seats: car.seats,
          airConditioning: car.airConditioning,
          basePricePerDay: undefined, // not in PublicCarDto — see note below
          markupRate: undefined, // not in PublicCarDto — see note below
        }}
        onSubmit={handleSubmit as (p: any) => Promise<void>}
      />
    </div>
  );
}
