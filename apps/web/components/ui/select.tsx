
"use client";

import {
  Children,
  forwardRef,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type SelectHTMLAttributes,
  type KeyboardEvent,
} from "react";
import { Check, ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface SelectProps
  extends Omit<
    SelectHTMLAttributes<HTMLSelectElement>,
    "children" | "defaultValue" | "onChange" | "value"
  > {
  children?: ReactNode;
  defaultValue?: string;
  invalid?: boolean;
  onChange?: SelectHTMLAttributes<HTMLSelectElement>["onChange"];
  value?: string;

  searchable?: boolean;
  searchPlaceholder?: string;
  noResultsText?: string;
}

interface OptionProps {
  children?: ReactNode;
  disabled?: boolean;
  value?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      "aria-describedby": ariaDescribedBy,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      className,
      children,
      defaultValue,
      disabled = false,
      form,
      id,
      invalid = false,
      name,
      onChange,
      required,
      title,
      value,
      searchable = false,
      searchPlaceholder = "Search...",
      noResultsText = "No results found",
      ...nativeProps
    },
    ref,
  ) => {
    const generatedId = useId();
    const listboxId = `${generatedId}-options`;

    const containerRef = useRef<HTMLDivElement>(null);
    const selectRef = useRef<HTMLSelectElement | null>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);

    const [internalValue, setInternalValue] = useState(defaultValue ?? "");
    const [open, setOpen] = useState(false);
    const [openUpward, setOpenUpward] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const [query, setQuery] = useState("");

    const selectedValue = value ?? internalValue;

    const options = Children.toArray(children).flatMap((child) => {
      if (!isValidElement<OptionProps>(child) || child.type !== "option") {
        return [];
      }

      const optionValue = child.props.value ?? "";
      const label = Children.toArray(child.props.children).join("");

      return [
        {
          value: optionValue,
          label,
          disabled: child.props.disabled ?? false,
        },
      ];
    });

    const filteredOptions = searchable
      ? options.filter((option) =>
          normalize(option.label).includes(normalize(query)),
        )
      : options;

    const selectedOption = options.find(
      (option) => option.value === selectedValue,
    );

    const activeOption = filteredOptions[activeIndex];

    useEffect(() => {
      if (!open) return;

      function handlePointerDown(event: PointerEvent) {
        if (
          containerRef.current &&
          !containerRef.current.contains(event.target as Node)
        ) {
          closeOptions(false);
        }
      }

      document.addEventListener("pointerdown", handlePointerDown);

      return () =>
        document.removeEventListener("pointerdown", handlePointerDown);
    }, [open]);

    useEffect(() => {
      if (open && searchable) {
        searchRef.current?.focus();
      }
    }, [open, searchable]);

    function closeOptions(returnFocus = true) {
      setOpen(false);
      setQuery("");

      if (returnFocus) {
        requestAnimationFrame(() => {
          if (searchable) {
            searchRef.current?.focus();
          } else {
            triggerRef.current?.focus();
          }
        });
      }
    }

    function showOptions() {
      if (disabled) return;

      const selectedIndex = options.findIndex(
        (option) => option.value === selectedValue,
      );

      setActiveIndex(
        selectedIndex >= 0 && !options[selectedIndex].disabled
          ? selectedIndex
          : Math.max(
              0,
              options.findIndex((option) => !option.disabled),
            ),
      );

      setQuery("");

      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;

        setOpenUpward(spaceBelow < 272 && rect.top > spaceBelow);
      }

      setOpen(true);
    }

    function chooseOption(optionValue: string) {
      const select = selectRef.current;
      if (!select) return;

      setInternalValue(optionValue);

      const valueSetter = Object.getOwnPropertyDescriptor(
        HTMLSelectElement.prototype,
        "value",
      )?.set;

      valueSetter?.call(select, optionValue);

      select.dispatchEvent(new Event("change", { bubbles: true }));

      closeOptions();
    }

    function moveActiveIndex(direction: 1 | -1) {
      if (!filteredOptions.length) return;

      let nextIndex = activeIndex;

      for (let count = 0; count < filteredOptions.length; count++) {
        nextIndex =
          (nextIndex + direction + filteredOptions.length) %
          filteredOptions.length;

        if (!filteredOptions[nextIndex].disabled) {
          setActiveIndex(nextIndex);
          return;
        }
      }
    }

    function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();

        if (!open) {
          showOptions();
          return;
        }

        moveActiveIndex(event.key === "ArrowDown" ? 1 : -1);
      } else if (event.key === "Enter") {
        if (!open) {
          event.preventDefault();
          showOptions();
          return;
        }

        event.preventDefault();

        if (activeOption && !activeOption.disabled) {
          chooseOption(activeOption.value);
        }
      } else if (event.key === "Escape" && open) {
        event.preventDefault();
        closeOptions();
      } else if (event.key === "Home" && open) {
        event.preventDefault();

        const index = filteredOptions.findIndex(
          (option) => !option.disabled,
        );

        if (index >= 0) setActiveIndex(index);
      } else if (event.key === "End" && open) {
        event.preventDefault();

        const index = filteredOptions.findLastIndex(
          (option) => !option.disabled,
        );

        if (index >= 0) setActiveIndex(index);
      } else if (
        event.key === "Tab" &&
        open
      ) {
        closeOptions(false);
      }
    }

    function handleSearch(nextQuery: string) {
      setQuery(nextQuery);

      const firstEnabledIndex = options.findIndex(
        (option) =>
          !option.disabled &&
          normalize(option.label).includes(normalize(nextQuery)),
      );

      setActiveIndex(Math.max(0, firstEnabledIndex));
    }

    return (
      <div ref={containerRef} className="relative">
        {/* Native select for forms */}
        <select
          {...nativeProps}
          ref={(node) => {
            selectRef.current = node;

            if (typeof ref === "function") ref(node);
            else if (ref) ref.current = node;
          }}
          aria-hidden="true"
          tabIndex={-1}
          className="sr-only"
          disabled={disabled}
          form={form}
          name={name}
          required={required}
          value={selectedValue}
          onChange={onChange}
        >
          {children}
        </select>

        {/* Searchable trigger */}
        {searchable ? (
          <div className="relative">
            <input
              id={id}
              ref={searchRef}
              type="text"
              role="combobox"
              value={open ? query : selectedOption?.label ?? ""}
              placeholder={searchPlaceholder}
              autoComplete="off"
              aria-label={ariaLabel}
              aria-expanded={open}
              aria-haspopup="listbox"
              aria-controls={open ? listboxId : undefined}
              aria-activedescendant={
                open && activeOption
                  ? `${listboxId}-option-${activeIndex}`
                  : undefined
              }
              aria-invalid={invalid || undefined}
              disabled={disabled}
              onFocus={() => {
                if (!open) showOptions();
              }}
              onClick={() => {
                if (!open) showOptions();
              }}
              onChange={(event) => {
                handleSearch(event.currentTarget.value);

                if (!open) setOpen(true);
              }}
              onKeyDown={handleKeyDown}
              className={cn(
                "min-h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 pe-10 text-sm text-foreground shadow-sm transition-colors",
                "hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                "disabled:cursor-not-allowed disabled:opacity-50",
                invalid && "border-destructive focus-visible:ring-destructive",
                className,
              )}
            />

            <ChevronDown
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground transition-transform duration-200",
                open && "rotate-180",
              )}
            />
          </div>
        ) : (
          /* Regular trigger */
          <button
            ref={triggerRef}
            id={id}
            type="button"
            role="combobox"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy}
            aria-controls={open ? listboxId : undefined}
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-invalid={invalid || undefined}
            disabled={disabled}
            title={title}
            onClick={() =>
              open ? closeOptions(false) : showOptions()
            }
            onKeyDown={handleKeyDown}
            className={cn("flex min-h-10 w-full items-center justify-between gap-3 rounded-lg border border-border bg-bg px-3 py-2 text-start text-sm text-fourground shadow-sm transition-colors",
              
              "hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
              "disabled:cursor-not-allowed disabled:opacity-50",
              invalid && "border-destructive focus-visible:ring-destructive",
              className,
            )}
          >
            <span
              className={cn(
                "min-w-0 flex-1 truncate",
                !selectedOption && "text-muted-foreground",
              )}
            >
              {selectedOption?.label ?? ""}
            </span>

            <ChevronRight
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-e-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground transition-transform duration-200",
                open && "rotate-180",
              )}
            />
          </button>
        )}

        {/* Dropdown */}
        {open && (
          <div
            className={cn(
              "absolute z-[60] w-full overflow-hidden rounded-xl border border-border bg-surface shadow-xl",
              "animate-dropdown-in",
              openUpward ? "bottom-full mb-2" : "top-full mt-2",
            )}
          >
            <div
              id={listboxId}
              role="listbox"
              aria-label={ariaLabel ?? "Options"}
              className="max-h-64 overflow-y-auto p-1.5"
            >
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option, index) => {
                  const selected = option.value === selectedValue;

                  return (
                    <div
                      key={`${option.value}-${index}`}
                      id={`${listboxId}-option-${index}`}
                      role="option"
                      aria-selected={selected}
                      aria-disabled={option.disabled || undefined}
                      onMouseEnter={() => setActiveIndex(index)}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() =>
                        !option.disabled &&
                        chooseOption(option.value)
                      }
                      className={cn(
                        "flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                        selected
                          ? "bg-primary/10 font-medium text-foreground"
                          : "text-foreground hover:bg-muted",
                        activeIndex === index &&
                          !selected &&
                          "bg-muted",
                        option.disabled &&
                          "pointer-events-none opacity-50",
                      )}
                    >
                      <span>{option.label}</span>

                      {selected && (
                        <Check
                          aria-hidden="true"
                          className="size-4 shrink-0 text-primary"
                        />
                      )}
                    </div>
                  );
                })
              ) : (
                <p
                  role="status"
                  className="px-3 py-4 text-center text-sm text-muted-foreground"
                >
                  {noResultsText}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    );
  },
);

Select.displayName = "Select";

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase()
    .trim();
}
