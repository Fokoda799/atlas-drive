import { useEffect, useRef, useState } from "react";

interface MultiSelectOption {
  value: string;
  label: string;
}

interface MultiSelectProps {
  value: string[];
  options: MultiSelectOption[];
  onChange: (value: string[]) => void;
}

export function MultiSelect({
  value,
  options,
  onChange,
}: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(
          event.target as Node
        )
      ) {
        setOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  function toggleOption(optionValue: string) {
    if (value.includes(optionValue)) {
      onChange(
        value.filter(
          (item) => item !== optionValue
        )
      );
    } else {
      onChange([...value, optionValue]);
    }
  }

  const selectedLabels = options
    .filter((option) =>
      value.includes(option.value)
    )
    .map((option) => option.label);

  function handleToggle() {
    if (!open && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();

        const spaceBelow =
        window.innerHeight - rect.bottom;

        const spaceAbove = rect.top;

        // Dropdown max height is 256px.
        // Add a little margin for safety.
        const dropdownHeight = 256;
        const margin = 8;

        setOpenUpward(
        spaceBelow < dropdownHeight + margin &&
        spaceAbove > spaceBelow
        );
    }

    setOpen((prev) => !prev);
    }

  return (
    <div
      ref={containerRef}
      className="relative"
    >
      {/* Trigger */}
      <button
        type="button"
        onClick={handleToggle}
        className="flex min-h-10 w-full items-center justify-between rounded-lg border border-border bg-surface px-3 py-2 text-left text-sm text-foreground shadow-sm outline-none transition-colors hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed"
      >
        <span
          className={
            selectedLabels.length === 0
              ? "text-muted-foreground"
              : "truncate"
          }
        >
          {selectedLabels.length === 0
            ? "Select features..."
            : selectedLabels.length === 1
              ? selectedLabels[0]
              : `${selectedLabels.length} features selected`}
        </span>

        <svg
          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${
            open ? "rotate-180" : ""
          }`}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {/* Dropdown */}
      {open && (
        <div
            className={`absolute z-[60] w-full overflow-auto rounded-xl border border-border bg-surface p-1.5 shadow-xl animate-dropdown-in ${
            openUpward
                ? "bottom-full mb-1"
                : "top-full mt-1"
            } max-h-64`}
        >
          {options.map((option) => {
            const selected = value.includes(
              option.value
            );

            return (
              <button
                key={option.value}
                type="button"
                onClick={() =>
                  toggleOption(option.value)
                }
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-muted"
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border ${
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input"
                  }`}
                >
                  {selected && (
                    <svg
                      className="h-3 w-3"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.704 5.29a1 1 0 010 1.42l-7.25 7.25a1 1 0 01-1.414 0l-3.75-3.75a1 1 0 011.414-1.42l3.043 3.044 6.543-6.544a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </span>

                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
