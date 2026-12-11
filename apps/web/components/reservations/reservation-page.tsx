"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Container } from "@/components/ui/container";
import { ReservationProgress } from "./reservation-progress";
import { ReservationSteps } from "./reservation-steps";
import { ReservationPriceSummary } from "./reservation-price-summary";
import { ReservationSuccess } from "./reservation-success";
import { ReservationError } from "./reservation-error";
import { CustomerFormValues } from "./reservation-customer-form";
import { ReservationCar, CreateReservationResult } from "@/lib/types";
import { getCarForReservation, checkReservationAvailability, createReservation } from "@/lib/api/reservations";
import { cn } from "@/lib/utils";
import { useLoadingOverlay } from "../loading/loading-overlay";
import { analytics } from "@/lib/analytics";
import { getDeliveryCity, DeliveryType, DeliveryCitySlug } from "@/lib/locations";

interface ReservationPageSearchParams {
  pickupCity: DeliveryCitySlug | null;
  pickupAt: string | null;
  returnAt: string | null;
  delivery: DeliveryType | null;
}

interface ReservationPageProps {
  car: ReservationCar | null;
  searchParams: ReservationPageSearchParams;
}

type LoadStatus = "loading" | "ready" | "error";

export function ReservationPage({ searchParams, car }: ReservationPageProps) {
  const t = useTranslations("reservation");
  const tHero = useTranslations("hero");
  const airportCity = searchParams.delivery === "airport"
    ? getDeliveryCity(searchParams.pickupCity)
    : undefined;
  const initialPickupAddress =
    airportCity?.airportKey
      ? `${tHero(airportCity.airportKey)}, ${tHero(airportCity.nameKey)}`
      : "";

  const [status, setStatus] = useState<LoadStatus>("ready");

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [pickupLocation, setPickupLocation] = useState<DeliveryCitySlug | null>(
    searchParams.pickupCity,
  );
  const [pickupAt, setPickupAt] = useState(searchParams.pickupAt ?? "");
  const [returnAt, setReturnAt] = useState(searchParams.returnAt ?? "");
  const [customer, setCustomer] = useState<CustomerFormValues>({
    name: "",
    phone: "",
    email: "",
    notes: "",
    pickupAddress: initialPickupAddress,
  });

  // Availability is checked when the user leaves Step 1, not on page load —
  // that way it's always validated against whatever dates they actually
  // end up choosing, not just whatever (possibly missing) values came in
  // through the URL.
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<{ availableFrom: string | null } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [result, setResult] = useState<CreateReservationResult | null>(null);

  useEffect(() => {
    if (step === 2) analytics.startForm();
  }, [step]);

  // useEffect(() => {
  //   let cancelled = false;

  //   async function load() {
  //     setStatus("loading");
  //     show(t("loading"));

  //     try {
  //       if (!car || !car.id) {
  //         setStatus("error");
  //         return;
  //       }

  //       const foundCar = await getCarForReservation(searchParams.carId);
  //       if (cancelled) return;

  //       if (!foundCar) {
  //         setStatus("error");
  //         return;
  //       }

  //       setCar(foundCar);
  //       setStatus("ready");
  //     } catch {
  //       if (!cancelled) setStatus("error");
  //     } finally {
  //       if (!cancelled) hide();
  //     }
  //   }

  //   load();
  //   return () => {
  //     cancelled = true;
  //   };
  // }, [searchParams.carId, show, hide, t]);

  async function handleContinueFromStep1() {
    if (!car || checkingAvailability) return;
    setCheckingAvailability(true);
    setAvailabilityError(null);

    try {
      const availability = await checkReservationAvailability({ carId: car.id, pickupAt, returnAt });
      if (!availability.available) {
        setAvailabilityError({ availableFrom: availability.availableFrom });
        return;
      }
      analytics.viewAvailability({
        car_id: car.id,
        available: availability.available,

        pickup_at: pickupAt,
        return_at: returnAt,

        ui_location: "reservation",
      });
      setStep(2);
    } catch {
      // Treat a failed availability check as "couldn't confirm" rather than
      // silently letting the user proceed — surfaced the same way as a
      // real unavailability, since neither has a specific alternate date.
      setAvailabilityError({ availableFrom: null });
    } finally {
      setCheckingAvailability(false);
    }
  }

  async function handleSubmit() {
    if (!car || submitting || !pickupLocation) return;
    setSubmitting(true);
    setSubmitError(false);

    try {
      const response = await createReservation({
        carId: car.id,
        customerName: customer.name,
        customerPhone: customer.phone,
        customerEmail: customer.email || undefined,
        pickupAddress: customer.pickupAddress || undefined,
        pickupAt,
        returnAt,
        pickupCity: pickupLocation,
        customerNotes: customer.notes || undefined,
      });
      analytics.submitReservation({
        car_id: car.id,

        pickup_city: pickupLocation,

        pickup_at: pickupAt,
        return_at: returnAt,

        ui_location: "reservation",
      });
            setResult(response);
    } catch {
      setSubmitError(true);
    } finally {
      setSubmitting(false);
    }
  }

  if (status === "loading") {
    return (
      <Container className="flex min-h-[50vh] items-center justify-center py-20">
        <p className="text-sm text-muted-foreground">{t("loading")}</p>
      </Container>
    );
  }

  if (status === "error" || !car) {
    // The only unrecoverable case left is a missing/unknown carId — every
    // other gap (location, dates) is now something the user fixes in Step 1.
    return (
      <Container className="py-20">
        <ReservationError kind="missingCar" />
      </Container>
    );
  }

  if (result) {
    return (
      <Container className="py-14">
        <ReservationSuccess
          referenceNumber={result.referenceNumber}
          car={car}
          pickupLocation={pickupLocation ?? ""}
          pickupAt={pickupAt}
          returnAt={returnAt}
        />
      </Container>
    );
  }

  if (submitError) {
    return (
      <Container className="py-20">
        <ReservationError kind="submitFailed" onRetry={handleSubmit} />
      </Container>
    );
  }

  return (
    <Container className="mt-10 py-10 sm:py-14">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{t("title")}</h1>
          </div>
        </div>

        <div className="mb-8">
          <ReservationProgress currentStep={step} />
        </div>

        <div className={cn(
          step > 1 ? "grid grid-cols-1 gap-8 xl:grid-cols-[1fr_300px]"
          : "flex justify-center",
        )}>
          <div className="w-full flex justify-center">
            <ReservationSteps
              step={step}
              car={car}
              pickupLocation={pickupLocation}
              pickupAt={pickupAt}
              returnAt={returnAt}
              onChangeLocation={(loc: DeliveryCitySlug) => {
                setPickupLocation(loc);
                setAvailabilityError(null);
              }}
              onChangePickupAt={(value) => {
                setPickupAt(value);
                setAvailabilityError(null);
              }}
              onChangeReturnAt={(value) => {
                setReturnAt(value);
                setAvailabilityError(null);
              }}
              checkingAvailability={checkingAvailability}
              availabilityError={availabilityError}
              customer={customer}
              onChangeCustomer={setCustomer}
              onContinueFromStep1={handleContinueFromStep1}
              onContinueFromStep2={() => setStep(3)}
              onBackToStep1={() => setStep(1)}
              onBackToStep2={() => setStep(2)}
              onSubmit={handleSubmit}
              submitting={submitting}
            />
          </div>

         {step > 1 &&( <aside className="xl:sticky xl:top-24 xl:self-start">
            <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
              <ReservationPriceSummary car={car} pickupLocation={pickupLocation ?? ""} pickupAt={pickupAt} returnAt={returnAt} />
            </div>
          </aside>)}
        </div>
      </div>
    </Container>
  );
}
