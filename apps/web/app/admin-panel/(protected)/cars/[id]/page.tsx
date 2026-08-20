"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { Trash2, Pencil, Image as ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ErrorState } from "@/components/admin/error-state";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { CarImageManager } from "@/components/admin/car-image-manager";
import { useAuth } from "@/context/auth-context";
import { getCarById } from "@/lib/api/cars";
import { deleteCar } from "@/lib/api/cars";
import { PublicCarDto } from "@/lib/types";
import { useRouter } from "next/navigation";

export default function AdminCarDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuth();
  const router = useRouter();
  const [car, setCar] = useState<PublicCarDto | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function load() {
    setStatus("loading");
    try {
      const result = await getCarById(id);
      if (!result) {
        setStatus("error");
        return;
      }
      setCar(result);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  async function handleDelete() {
    await deleteCar(id);
    router.push("/admin-panel/cars");
  }

  if (status === "loading") return <div className="h-64 animate-pulse rounded-xl bg-muted" />;
  if (status === "error" || !car) return <ErrorState message="Unable to load this car." onRetry={load} />;

  return (
    <div className="max-w-3xl space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-foreground">
            {car.brand} {car.model}
            {car.year ? <span className="text-muted-foreground"> · {car.year}</span> : null}
          </h2>
          {car.availability && (
            <Badge className="mt-1.5" variant={car.availability.available ? "success" : "outline"}>
              {car.availability.available ? "Available" : "Unavailable"}
            </Badge>
          )}
        </div>
        <div className="flex gap-2">
          <Link
            href={`/admin-panel/cars/${car.id}/edit`}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border px-3 text-sm font-medium text-foreground hover:bg-muted"
          >
            <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
            Edit
          </Link>
          {user?.role === "ADMIN" && (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-destructive/30 px-3 text-sm font-medium text-destructive hover:bg-destructive/5"
            >
              <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
              Delete
            </button>
          )}
        </div>
      </div>

      <section>
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
          <ImageIcon aria-hidden="true" className="h-4 w-4" />
          Images
        </h3>
        <CarImageManager carId={car.id} images={car.images ?? []} onChange={(images) => setCar({ ...car, images })} />
      </section>

      <section>
        <h3 className="mb-3 text-sm font-semibold text-foreground">Details</h3>
        <dl className="grid grid-cols-2 gap-4 rounded-xl border border-border bg-surface p-4 sm:grid-cols-3">
          <DetailItem label="Price / day" value={`${car.pricePerDay} MAD`} />
          <DetailItem label="Transmission" value={car.transmission === "AUTOMATIC" ? "Automatic" : "Manual"} />
          <DetailItem label="Fuel type" value={car.fuelType} />
          <DetailItem label="Seats" value={String(car.seats)} />
          <DetailItem label="Air conditioning" value={car.airConditioning ? "Yes" : "No"} />
        </dl>
      </section>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this car?"
        description="This permanently removes the car and its images. This cannot be undone."
        confirmLabel="Delete car"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}

interface DetailItemProps {
  label: string;
  value: React.ReactNode;
}

function DetailItem({ label, value }: DetailItemProps) {
  return (
    <div className="space-y-1">
      <dt className="text-xs font-medium text-muted-foreground">
        {label}
      </dt>

      <dd className="text-sm font-semibold text-foreground">
        {value}
      </dd>
    </div>
  );
}