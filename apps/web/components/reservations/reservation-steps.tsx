"use client";

import { ReservationCar } from "@/lib/types";
import { ReservationCarSummary } from "./reservation-car-summary";
import { ReservationRentalDetails } from "./reservation-rental-summary";
import { ReservationCustomerForm, CustomerFormValues } from "./reservation-customer-form";
import { ReservationReview } from "./reservation-review";
import { DeliveryCitySlug } from "@/lib/locations";

interface ReservationStepsProps {
  step: 1 | 2 | 3 | 4;
  car: ReservationCar;
  pickupLocation: DeliveryCitySlug | null;
  pickupAt: string;
  returnAt: string;
  onChangeLocation: (location: DeliveryCitySlug) => void;
  onChangePickupAt: (value: string) => void;
  onChangeReturnAt: (value: string) => void;
  customer: CustomerFormValues;
  onChangeCustomer: (values: CustomerFormValues) => void;
  onContinueFromStep1: () => void;
  onContinueFromStep2: () => void;
  onBackToStep1: () => void;
  onBackToStep2: () => void;
  onSubmit: () => void;
  submitting: boolean;
  checkingAvailability: boolean;
  availabilityError: { availableFrom: string | null } | null;
}

export function ReservationSteps({
  step,
  car,
  pickupLocation,
  pickupAt,
  returnAt,
  onChangeLocation,
  onChangePickupAt,
  onChangeReturnAt,
  customer,
  onChangeCustomer,
  onContinueFromStep1,
  onContinueFromStep2,
  onBackToStep1,
  onBackToStep2,
  onSubmit,
  submitting,
  checkingAvailability,
  availabilityError,
}: ReservationStepsProps) {
  if (step === 1) {
    return (
      <div className="w-full max-w-3xl space-y-6">
        <ReservationCarSummary car={car} />

        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">Trip details</p>
              <h2 className="mt-1 text-xl font-semibold text-foreground">Choose your rental</h2>
            </div>
          </div>

          <ReservationRentalDetails
            pricePerDay={car.pricePerDay}
            pickupLocation={pickupLocation}
            pickupAt={pickupAt}
            returnAt={returnAt}
            onChangeLocation={onChangeLocation}
            onChangePickupAt={onChangePickupAt}
            onChangeReturnAt={onChangeReturnAt}
            onContinue={onContinueFromStep1}
            checkingAvailability={checkingAvailability}
            availabilityError={availabilityError}
          />
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <ReservationCustomerForm
        values={customer}
        onChange={onChangeCustomer}
        onBack={onBackToStep2}
        onContinue={onContinueFromStep2}
      />
    );
  }

  return (
    <ReservationReview
      car={car}
      pickupLocation={pickupLocation}
      pickupAt={pickupAt}
      returnAt={returnAt}
      customer={customer}
      onBack={onBackToStep2}
      onSubmit={onSubmit}
      submitting={submitting}
    />
  );
}
