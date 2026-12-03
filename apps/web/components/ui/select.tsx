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
} from "react";
import { Check, ChevronDown } from "lucide-react";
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
      ...nativeProps
    },
    ref,
  ) => {
    const generatedId = useId();
    const listboxId = `${generatedId}-options`;
    const containerRef = useRef<HTMLDivElement>(null);
    const selectRef = useRef<HTMLSelectElement | null>(null);
    const [internalValue, setInternalValue] = useState(defaultValue ?? "");
    const [open, setOpen] = useState(false);
    const [openUpward, setOpenUpward] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const selectedValue = value ?? internalValue;

    const options = Children.toArray(children).flatMap((child) => {
      if (!isValidElement<OptionProps>(child) || child.type !== "option") {
        return [];
      }

      const optionValue = child.props.value ?? "";
      const label = Children.toArray(child.props.children).join("");
      return [{ value: optionValue, label, disabled: child.props.disabled ?? false }];
    });

    const selectedOption = options.find((option) => option.value === selectedValue);

    useEffect(() => {
      if (!open) return;

      function handlePointerDown(event: MouseEvent) {
        if (
          containerRef.current &&
          !containerRef.current.contains(event.target as Node)
        ) {
          setOpen(false);
        }
      }

      document.addEventListener("mousedown", handlePointerDown);
      return () => document.removeEventListener("mousedown", handlePointerDown);
    }, [open]);

    function showOptions() {
      if (disabled) return;

      const selectedIndex = options.findIndex(
        (option) => option.value === selectedValue,
      );
      setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);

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
      setOpen(false);
    }

    function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (!open) {
          showOptions();
          return;
        }

        const direction = event.key === "ArrowDown" ? 1 : -1;
        let nextIndex = activeIndex;
        for (let count = 0; count < options.length; count += 1) {
          nextIndex =
            (nextIndex + direction + options.length) % options.length;
          if (!options[nextIndex]?.disabled) break;
        }
        setActiveIndex(nextIndex);
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (!open) {
          showOptions();
        } else {
          const option = options[activeIndex];
          if (option && !option.disabled) chooseOption(option.value);
        }
      } else if (event.key === "Escape" && open) {
        event.preventDefault();
        setOpen(false);
      } else if (event.key === "Home" && open) {
        event.preventDefault();
        setActiveIndex(options.findIndex((option) => !option.disabled));
      } else if (event.key === "End" && open) {
        event.preventDefault();
        setActiveIndex(
          options.findLastIndex((option) => !option.disabled),
        );
      }
    }

    return (
      <div ref={containerRef} className="relative">
        <select
          {...nativeProps}
          ref={(node) => {
            selectRef.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref) ref.current = node;
          }}
          aria-hidden="true"
          className="sr-only"
          disabled={disabled}
          form={form}
          name={name}
          required={required}
          tabIndex={-1}
          value={selectedValue}
          onChange={onChange}
        >
          {children}
        </select>

        <button
          id={id}
          type="button"
          role="combobox"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          aria-controls={open ? listboxId : undefined}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-activedescendant={
            open ? `${listboxId}-option-${activeIndex}` : undefined
          }
          aria-invalid={invalid || undefined}
          disabled={disabled}
          title={title}
          onClick={() => (open ? setOpen(false) : showOptions())}
          onKeyDown={handleKeyDown}
          className={cn(
            "flex min-h-10 w-full items-center justify-between gap-3 rounded-lg border border-border bg-surface px-3 py-2 text-left text-sm text-foreground shadow-sm transition-colors",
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
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
              open && "rotate-180",
            )}
          />
        </button>

        {open && (
          <div
            id={listboxId}
            role="listbox"
            className={cn(
              "absolute z-[60] max-h-64 w-full overflow-y-auto rounded-xl border border-border bg-surface p-1.5 shadow-xl",
              "animate-dropdown-in",
              openUpward ? "bottom-full mb-2" : "top-full mt-2",
            )}
          >
            {options.map((option, index) => {
              const selected = option.value === selectedValue;
              return (
                <div
                  key={`${option.value}-${index}`}
                  id={`${listboxId}-option-${index}`}
                  role="option"
                  aria-selected={selected}
                  aria-disabled={option.disabled || undefined}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => !option.disabled && chooseOption(option.value)}
                  className={cn(
                    "flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                    selected
                      ? "bg-primary/10 font-medium text-foreground"
                      : "text-foreground hover:bg-muted",
                    activeIndex === index && !selected && "bg-muted",
                    option.disabled && "pointer-events-none opacity-50",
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
            })}
          </div>
        )}
      </div>
    );
  },
);
Select.displayName = "Select";
