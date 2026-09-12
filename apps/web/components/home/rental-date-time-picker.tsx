"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import {
  ChevronLeft,
  ChevronRight,
  Clock3,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  addMonths,
  buildCalendar,
  combineDateAndTime,
  formatTime,
  getTime,
  getWeekdays,
  isDateAvailable,
  isSameDay,
  isTimeAvailable,
  startOfDay,
} from "@/lib/utils";

type DateField = "pickup" | "return";

const TIME_SLOTS = Array.from(
  { length: 25 },
  (_, index) => {
    const total = 8 * 60 + index * 30;

    const hours = Math.floor(total / 60);
    const minutes = total % 60;

    return `${hours
      .toString()
      .padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}`;
  }
);

interface RentalDateTimePickerProps {
  field: DateField;
  value: string;
  pickupAt: string;
  locale: string;

  month: Date;
  onMonthChange: (month: Date) => void;

  onChange: (
    field: DateField,
    value: string
  ) => void;

  onClose: () => void;
}

export function RentalDateTimePicker({
  field,
  value,
  pickupAt,
  locale,
  month,
  onMonthChange,
  onChange,
  onClose,
}: RentalDateTimePickerProps) {
  const t = useTranslations("hero");

  const timeSectionRef = useRef<HTMLElement>(null);
  
  const selectedDate = value
    ? new Date(value)
    : field === "return" && pickupAt
      ? new Date(pickupAt)
      : new Date();

  const minDate =
    field === "pickup"
      ? startOfDay(new Date())
      : pickupAt
        ? startOfDay(new Date(pickupAt))
        : startOfDay(new Date());

  const days = buildCalendar(month);

  function handleDateSelect(date: Date) {
    const time =
      value
        ? getTime(value)
        : field === "return" && pickupAt
          ? getTime(pickupAt)
          : "10:00";

    const nextValue =
      combineDateAndTime(date, time);

    onChange(field, nextValue);

    requestAnimationFrame(() => {
      timeSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }

  function handleTimeSelect(time: string) {
    const nextValue =
      combineDateAndTime(
        selectedDate,
        time
      );
    
    if (
      field === "return" &&
      pickupAt &&
      new Date(nextValue) <=
        new Date(pickupAt)
    ) {
      return;
    }

    onChange(field, nextValue);

    onClose();
  }

  return (
    <div className="space-y-7">
      {/* Calendar */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() =>
              onMonthChange(addMonths(month, -1))
            }
            className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={t("previousMonth")}
          >
            <ChevronLeft size={18} />
          </button>

          <h3 className="text-sm font-semibold capitalize text-foreground">
            {new Intl.DateTimeFormat(locale, {
              month: "long",
              year: "numeric",
            }).format(month)}
          </h3>

          <button
            type="button"
            onClick={() =>
              onMonthChange(addMonths(month, 1))
            }
            className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={t("nextMonth")}
          >
            <ChevronRight size={18} />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {getWeekdays(locale).map(
            (day) => (
              <div
                key={day}
                className="py-2 text-center text-xs font-semibold text-muted-foreground"
              >
                {day}
              </div>
            )
          )}

          {days.map((date, index) => {
            const disabled =
              !isDateAvailable(
                field,
                date,
                minDate,
                pickupAt
              );

            const selected =
              isSameDay(
                date,
                selectedDate
              );

            return (
              <button
                key={`${date.toISOString()}-${index}`}
                type="button"
                disabled={disabled}
                onClick={() =>
                  handleDateSelect(date)
                }
                className={cn(
                  "aspect-square rounded-xl text-sm transition-colors",
                  disabled &&
                    "cursor-not-allowed opacity-25",
                  !disabled &&
                    !selected &&
                    "hover:bg-muted",
                  selected &&
                    "bg-primary font-semibold text-primary-foreground"
                )}
              >
                {date.getDate()}
              </button>
            );
          })}
        </div>
      </section>

      {/* Time */}
      <section ref={timeSectionRef} className="border-t border-border pt-6">
        <div className="mb-4 flex items-center gap-2">
          <Clock3
            size={17}
            className="text-primary"
          />

          <div>
            <h3 className="text-sm font-semibold">
              {t("pickupTime")}
            </h3>

            <p className="text-xs text-muted-foreground">
              {t("timeInterval")}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {TIME_SLOTS.map((time) => {
            const disabled =
              !isTimeAvailable(
                field,
                time,
                selectedDate,
                pickupAt
              );

            const selected =
              value &&
              getTime(value) === time;

            return (
              <button
                key={time}
                type="button"
                disabled={disabled}
                onClick={() =>
                  handleTimeSelect(time)
                }
                className={cn(
                  "rounded-xl border px-3 py-3 text-sm font-medium transition-colors",
                  disabled &&
                    "cursor-not-allowed opacity-30",
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border hover:border-primary hover:bg-muted"
                )}
              >
                {formatTime(time, locale)}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
