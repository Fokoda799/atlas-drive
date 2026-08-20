"use client";

import { useRouter } from "next/navigation";
import { CarForm } from "@/components/admin/car-form";
import { createCar } from "@/lib/api/cars";
import { CreateCarPayload } from "@/lib/types";

export default function NewCarPage() {
  const router = useRouter();

  async function handleSubmit(payload: CreateCarPayload) {
    const car = await createCar(payload);
    router.push(`/admin-panel/cars/${car.id}`);
  }

  return (
    <div>
      <h2 className="mb-6 text-lg font-semibold text-foreground">Add a car</h2>
      <CarForm mode="create" onSubmit={handleSubmit as (p: any) => Promise<void>} />
    </div>
  );
}
