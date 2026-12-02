"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { RentalDateTimePicker } from "./rental-date-time-picker";
import { cn, startOfMonth } from "@/lib/utils";
import { useTranslations } from "next-intl";

type DateField = "pickup" | "return";

interface RentalDateTimeModalProps {
  field: DateField;
  pickupAt: string;
  returnAt: string;
  locale: string;
  onChange: (
    field: DateField,
    value: string
  ) => void;
  onClose: () => void;
}

export function RentalDateTimeModal({
  field,
  pickupAt,
  returnAt,
  locale,
  onChange,
  onClose,
}: RentalDateTimeModalProps) {
  const t = useTranslations("hero");
  const [mounted, setMounted] = useState(false);

  const value =
    field === "pickup"
      ? pickupAt
      : returnAt;

  const [calendarMonth, setCalendarMonth] =
    useState(() => {
      if (value) {
        return startOfMonth(new Date(value));
      }

      if (field === "return" && pickupAt) {
        return startOfMonth(new Date(pickupAt));
      }

      return startOfMonth(new Date());
    });

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [onClose]);

  function handleMonthChange(month: Date) {
    setCalendarMonth(startOfMonth(month));
  }

  if (!mounted) return null;

  return createPortal(
    // z-[100] (bracketed) instead of z-100 — z-100 isn't a real Tailwind
    // class, so it was compiling to nothing and letting other page
    // elements render above this modal.
    <div className="fixed inset-0 z-[210]">
      {/* Backdrop */}
      <button
        type="button"
        aria-label={t("closeModal")}
        onClick={onClose}
        className="absolute inset-0 animate-modal-backdrop bg-black/50 backdrop-blur-[2px]"
      />

      {/* Desktop modal */}
      <div
        role="dialog"
        aria-modal="true"
        className="
          animate-calendar-modal
          absolute left-1/2 top-1/2 z-10
          hidden w-[min(92vw,600px)]
          -translate-x-1/2 -translate-y-1/2
          overflow-hidden
          rounded-2xl border border-border
          bg-surface shadow-2xl
          sm:flex sm:max-h-[calc(100dvh-2rem)]
          sm:flex-col
        "
      >
        <ModalHeader
          field={field}
          value={value}
          locale={locale}
          onClose={onClose}
        />

        <div className="min-h-0 flex-1 overflow-y-auto p-6">
          <RentalDateTimePicker
            field={field}
            value={value}
            pickupAt={pickupAt}
            locale={locale}
            month={calendarMonth}
            onMonthChange={setCalendarMonth}
            onChange={onChange}
            onClose={onClose}
          />
        </div>
      </div>

      {/* Mobile bottom sheet */}
      <div
        role="dialog"
        aria-modal="true"
        className="
          animate-calendar-sheet
          absolute inset-x-0 bottom-0 z-10
          flex max-h-[85dvh]
          flex-col
          overflow-hidden
          rounded-t-3xl
          border-t border-border
          bg-surface shadow-2xl
          sm:hidden
        "
      >
        <div className="flex shrink-0 justify-center pt-3">
          <div className="h-1.5 w-12 rounded-full bg-muted-foreground/30" />
        </div>

        <ModalHeader
          field={field}
          value={value}
          locale={locale}
          onClose={onClose}
          mobile
        />

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-7 pt-2">
          <RentalDateTimePicker
            field={field}
            value={value}
            pickupAt={pickupAt}
            locale={locale}
            month={calendarMonth}
            onMonthChange={setCalendarMonth}
            onChange={onChange}
            onClose={onClose}
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}

function ModalHeader({
  field,
  value,
  locale,
  onClose,
  mobile,
}: {
  field: DateField;
  value: string;
  locale: string;
  onClose: () => void;
  mobile?: boolean;
}) {
  const t = useTranslations("hero");

  return (
    <div
      className={cn(
        "relative z-60 flex shrink-0 items-center justify-between border-b border-border",
        mobile ? "px-5 pb-4 pt-2" : "px-6 py-5"
      )}
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">
          {field === "pickup"
            ? t("pickup")
            : t("return")}
        </p>

        <p className="mt-1 text-base font-semibold text-foreground">
          {value
            ? new Intl.DateTimeFormat(locale, {
                weekday: "long",
                month: "long",
                day: "numeric",
              }).format(new Date(value))
            : t("chooseDateAndTime")}
        </p>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label={t("closeDatePicker")}
        className="
          relative z-50
          rounded-full p-2
          text-muted-foreground
          transition-colors
          hover:bg-muted
          hover:text-foreground
          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-primary
        "
      >
        <X size={20} />
      </button>
    </div>
  );
}
