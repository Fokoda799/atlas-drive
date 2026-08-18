"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { CalendarDays, Check, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { LocationSelector } from "./location-selector";
import { RentalDateField } from "@/components/home/rental-date-field";
import { RentalDateTimeModal } from "@/components/home/rental-date-time-modal";
import { cn } from "@/lib/utils";

export interface RentalSearchState {
  pickupCity: string | null;
  pickupAt: string;
  returnAt: string;
}

export interface RentalSearchProps {
  value?: Partial<RentalSearchState>;
  onChange?: (state: RentalSearchState) => void;
  variant?: "hero" | "summary";
  className?: string;
  locationClassName?: string;
  dateClassName?: string;
  buttonClassName?: string;
  showSearchButton?: boolean;
  hideDatePrompt?: boolean;
  /** Opens the location menu upward when there is not enough viewport space below it. */
  flipLocationSelector?: boolean;
}

type DateField = "pickup" | "return";

/**
 * Where the portaled location menu should sit, in viewport (`fixed`)
 * coordinates. Only one of `top`/`bottom` is set at a time — `bottom` for
 * the "open upward" case, `top` for the normal "open downward" case.
 */
interface MenuPosition {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
}

// Matches LocationSelector's max height. Used purely to decide whether
// there's enough room below the field to open downward.
const LOCATION_MENU_HEIGHT = 300;
// Gap between the field and the menu — same 0.5rem the old `mt-2`/`mb-2` gave it.
const MENU_GAP = 8;

export function RentalSearch({
  value,
  onChange,
  variant = "hero",
  className,
  locationClassName,
  dateClassName,
  buttonClassName,
  showSearchButton = true,
  hideDatePrompt = false,
  flipLocationSelector = false,
}: RentalSearchProps) {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("hero");

  const [state, setState] = useState<RentalSearchState>({
    pickupCity: value?.pickupCity ?? null,
    pickupAt: value?.pickupAt ?? "",
    returnAt: value?.returnAt ?? "",
  });

  const [locationQuery, setLocationQuery] = useState(
    value?.pickupCity ?? ""
  );

  const [locationOpen, setLocationOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);
  const locationFieldRef = useRef<HTMLDivElement>(null);

  const [datePicker, setDatePicker] = useState<DateField | null>(null);

  useEffect(() => {
    if (!value) return;

    setState({
      pickupCity: value.pickupCity ?? null,
      pickupAt: value.pickupAt ?? "",
      returnAt: value.returnAt ?? "",
    });

    setLocationQuery(value.pickupCity ?? "");
  }, [value?.pickupCity, value?.pickupAt, value?.returnAt]);

  // While the menu is open, keep it anchored to the field if the page
  // scrolls or the window resizes. `position: fixed` coordinates are
  // viewport-relative, so without this the menu would drift away from
  // the input as soon as the page moved under it.
  useEffect(() => {
    if (!locationOpen) return;

    function reposition() {
      setMenuPosition(computeMenuPosition());
    }

    // `capture: true` so this also fires for scrolling inside a nested
    // scroll container, not just the window itself.
    window.addEventListener("scroll", reposition, true);
    window.addEventListener("resize", reposition);

    return () => {
      window.removeEventListener("scroll", reposition, true);
      window.removeEventListener("resize", reposition);
    };
  }, [locationOpen]);

  function computeMenuPosition(): MenuPosition | null {
    const rect = locationFieldRef.current?.getBoundingClientRect();
    if (!rect) return null;

    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUpward =
      flipLocationSelector &&
      spaceBelow < LOCATION_MENU_HEIGHT &&
      spaceAbove > spaceBelow;

    return openUpward
      ? {
          bottom: window.innerHeight - rect.top + MENU_GAP,
          left: rect.left,
          width: rect.width,
        }
      : {
          top: rect.bottom + MENU_GAP,
          left: rect.left,
          width: rect.width,
        };
  }

  function updateState(next: Partial<RentalSearchState>) {
    const updated = {
      ...state,
      ...next,
    };

    setState(updated);
    onChange?.(updated);
  }

  function handleLocationSelect(pickupCity: string) {
    setLocationQuery(pickupCity);
    updateState({ pickupCity: pickupCity });
    setLocationOpen(false);
  }

  function openLocationSelector() {
    setMenuPosition(computeMenuPosition());
    setLocationOpen(true);
  }

  function openDatePicker(field: DateField) {
    setDatePicker(field);
  }

  function closeDatePicker() {
    setDatePicker(null);
  }

  function handleDateChange(
    field: DateField,
    value: string
  ) {
    if (field === "pickup") {
      updateState({
        pickupAt: value,
      });
      return;
    }

    updateState({
      returnAt: value,
    });
  }

  function handleSearch() {
    if (
      !state.pickupCity ||
      !state.pickupAt ||
      !state.returnAt
    ) {
      return;
    }

    const params = new URLSearchParams({
      pickupCity: state.pickupCity,
      pickupAt: state.pickupAt,
      returnAt: state.returnAt,
    });

    router.push(`/${locale}/cars?${params.toString()}`);
  }

  const validDates =
    state.pickupAt &&
    state.returnAt &&
    new Date(state.returnAt) >
      new Date(state.pickupAt);

  const canSearch = Boolean(
    state.pickupCity &&
      state.pickupAt &&
      state.returnAt &&
      validDates
  );

  return (
    <>
      <div
        className={cn(
          "relative rounded-2xl bg-surface/95 shadow-2xl backdrop-blur",
          className
        )}
      >
        {/* Location */}
        <div ref={locationFieldRef} className="relative">
          <div className="flex h-16 items-center gap-3 px-5">
            <MapPin
              size={19}
              className="shrink-0 text-primary"
            />

            <input
              type="text"
              value={locationQuery}
              placeholder={t("locationPlaceholder")}
              onFocus={openLocationSelector}
              onChange={(event) => {
                setLocationQuery(event.target.value);

                updateState({
                  pickupCity: null,
                });

                openLocationSelector();
              }}
              className={cn(
                "min-w-0 flex-1 bg-transparent text-base font-medium",
                "text-foreground outline-none",
                "placeholder:text-muted-foreground",
                locationClassName
              )}
            />

            {state.pickupCity && (
              <Check
                size={18}
                className="shrink-0 text-green-600"
              />
            )}
          </div>

          {/*
            Portaled straight to document.body. The wrapper above has
            `backdrop-blur`, which creates its own CSS stacking context —
            anything absolutely positioned inside it (like this menu used
            to be) can never paint above elements outside it, no matter
            how high its z-index goes. Rendering outside that subtree via
            createPortal sidesteps the trap entirely. Positioning is done
            manually since `position: absolute` had relied on this
            wrapper being the nearest positioned ancestor — that
            relationship no longer exists once portaled.
          */}
          {locationOpen &&
            menuPosition &&
            createPortal(
              <div
                style={{
                  position: "fixed",
                  left: menuPosition.left,
                  width: menuPosition.width,
                  ...(menuPosition.top !== undefined
                    ? { top: menuPosition.top }
                    : { bottom: menuPosition.bottom }),
                }}
                className="z-[60]"
              >
                <LocationSelector
                  query={locationQuery}
                  onSelect={handleLocationSelect}
                  onClose={() => setLocationOpen(false)}
                />
              </div>,
              document.body
            )}
        </div>

        {/* Dates */}
        {state.pickupCity && (
          <div className="border-t border-border">
            {!hideDatePrompt && (
              <div className="px-5 py-3">
                <div className="flex items-center gap-2">
                  <CalendarDays
                    size={15}
                    className="text-primary"
                  />

                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {t("selectDates")}
                  </span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2">
              <RentalDateField
                label={t("pickupDate")}
                value={state.pickupAt}
                placeholder={t("selectPickupDate")}
                className={dateClassName}
                onClick={() =>
                  openDatePicker("pickup")
                }
              />

              <RentalDateField
                label={t("returnDate")}
                value={state.returnAt}
                placeholder={t("selectReturnDate")}
                className={cn(
                  "border-t border-border sm:border-s",
                  dateClassName
                )}
                error={
                  Boolean(
                    state.pickupAt &&
                      state.returnAt &&
                      !validDates
                  )
                }
                onClick={() =>
                  openDatePicker("return")
                }
              />
            </div>

            {showSearchButton && (
              <div className="border-t border-border p-4">
                <Button
                  className={cn(
                    "w-full",
                    buttonClassName
                  )}
                  disabled={!canSearch}
                  onClick={handleSearch}
                >
                  {t("searchButton")}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Date/time modal */}
      {datePicker && (
        <RentalDateTimeModal
          field={datePicker}
          pickupAt={state.pickupAt}
          returnAt={state.returnAt}
          locale={locale}
          onChange={handleDateChange}
          onClose={closeDatePicker}
        />
      )}
    </>
  );
}
