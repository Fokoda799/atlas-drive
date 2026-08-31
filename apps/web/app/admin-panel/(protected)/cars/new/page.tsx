"use client";

import { useRouter } from "next/navigation";
import { CarForm } from "@/components/admin/car-form";

export default function NewCarPage() {
  const router = useRouter();

  async function handleSubmit(carId: string) {
    router.push(`/admin-panel/cars/${carId}`);
  }

  return (
    <div className="space-y-8">
      <h2 className="text-lg font-semibold text-foreground">Add a car</h2>
      <CarForm mode="create" onSubmit={handleSubmit as (p: any) => Promise<void>} />
    </div>
  );
}
