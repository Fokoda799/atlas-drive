"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface CustomerFormValues {
  name: string;
  phone: string;
  email: string;
  notes: string;
  pickupAddress: string;
}

interface ReservationCustomerFormProps {
  values: CustomerFormValues;
  onChange: (values: CustomerFormValues) => void;
  onBack: () => void;
  onContinue: () => void;
}

const PHONE_PATTERN = /^[0-9+()\s-]{8,}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ReservationCustomerForm({ values, onChange, onBack, onContinue }: ReservationCustomerFormProps) {
  const t = useTranslations("reservation.customerForm");
  const [touched, setTouched] = useState({ name: false, phone: false, email: false, pickupAddress: false });

  const nameError = touched.name && values.name.trim().length === 0 ? t("nameRequired") : null;
  const phoneError = touched.phone
    ? values.phone.trim().length === 0
      ? t("phoneRequired")
      : !PHONE_PATTERN.test(values.phone)
        ? t("phoneInvalid")
        : null
    : null;
  const emailError =
    touched.email && values.email.trim().length > 0 && !EMAIL_PATTERN.test(values.email)
      ? t("emailInvalid")
      : null;

  const pickupAddressError = touched.email && values.email.trim().length > 0 ? t("pickupAddress"): null

  const canContinue =
    values.name.trim().length > 0 &&
    values.phone.trim().length > 0 &&
    PHONE_PATTERN.test(values.phone) &&
    (values.email.trim().length === 0 || EMAIL_PATTERN.test(values.email));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ name: true, phone: true, email: true, pickupAddress: true });
    if (canContinue) onContinue();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 w-3/4">
      <div>
        <label htmlFor="customer-name" className="mb-1.5 block text-sm font-medium text-foreground">
          {t("fullName")} <span className="text-destructive">*</span>
        </label>
        <Input
          id="customer-name"
          value={values.name}
          onChange={(e) => onChange({ ...values, name: e.target.value })}
          onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
          placeholder={t("fullNamePlaceholder")}
          invalid={Boolean(nameError)}
          aria-describedby={nameError ? "customer-name-error" : undefined}
        />
        {nameError && (
          <p id="customer-name-error" role="alert" className="mt-1 text-sm text-destructive">
            {nameError}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="customer-phone" className="mb-1.5 block text-sm font-medium text-foreground">
          {t("phone")} <span className="text-destructive">*</span>
        </label>
        <Input
          id="customer-phone"
          type="tel"
          value={values.phone}
          onChange={(e) => onChange({ ...values, phone: e.target.value })}
          onBlur={() => setTouched((prev) => ({ ...prev, phone: true }))}
          placeholder={t("phonePlaceholder")}
          invalid={Boolean(phoneError)}
          aria-describedby={phoneError ? "customer-phone-error" : undefined}
        />
        {phoneError && (
          <p id="customer-phone-error" role="alert" className="mt-1 text-sm text-destructive">
            {phoneError}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="customer-pickup-address" className="mb-1.5 block text-sm font-medium text-foreground">
          {t("pickupAddress")}
        </label>
        <Input
          id="customer-pickup-address"
          value={values.pickupAddress}
          onChange={(e) => onChange({ ...values, pickupAddress: e.target.value })}
          onBlur={() => setTouched((prev) => ({ ...prev, pickupAddress: true }))}
          placeholder={t("pickupAddressPlaceholder")}
          invalid={Boolean(pickupAddressError)}
          aria-describedby={pickupAddressError ? "customer-pickup-address-error" : undefined}
        />
        {pickupAddressError && (
          <p id="customer-pickup-address-error" role="alert" className="mt-1 text-sm text-destructive">
            {pickupAddressError}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="customer-email" className="mb-1.5 block text-sm font-medium text-foreground">
          {t("email")}
        </label>
        <Input
          id="customer-email"
          type="email"
          value={values.email}
          onChange={(e) => onChange({ ...values, email: e.target.value })}
          onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
          placeholder={t("emailPlaceholder")}
          invalid={Boolean(emailError)}
          aria-describedby={emailError ? "customer-email-error" : undefined}
        />
        {emailError && (
          <p id="customer-email-error" role="alert" className="mt-1 text-sm text-destructive">
            {emailError}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="customer-notes" className="mb-1.5 block text-sm font-medium text-foreground">
          {t("notes")}
        </label>
        <textarea
          id="customer-notes"
          value={values.notes}
          onChange={(e) => onChange({ ...values, notes: e.target.value })}
          placeholder={t("notesPlaceholder")}
          rows={3}
          className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        />
      </div>

      <div className="flex items-center justify-between gap-3 pt-1">
        <Button type="button" variant="outline" onClick={onBack}>
          {t("back")}
        </Button>
        <Button type="submit">{t("continue")}</Button>
      </div>
    </form>
  );
}
