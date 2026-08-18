import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function startOfDay(date: Date) {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
}

export function startOfMonth(date: Date) {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    1
  );
}

export function addMonths(
  date: Date,
  amount: number
) {
  return new Date(
    date.getFullYear(),
    date.getMonth() + amount,
    1
  );
}

export function isSameDay(
  a: Date,
  b: Date
) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function buildCalendar(
  month: Date
) {
  const first = startOfMonth(month);

  const offset =
    (first.getDay() + 6) % 7;

  const daysInMonth = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0
  ).getDate();

  const days: Date[] = [];

  for (let i = 0; i < offset; i++) {
    const date = new Date(first);

    date.setDate(
      date.getDate() - (offset - i)
    );

    days.push(date);
  }

  for (
    let day = 1;
    day <= daysInMonth;
    day++
  ) {
    days.push(
      new Date(
        month.getFullYear(),
        month.getMonth(),
        day
      )
    );
  }

  while (days.length < 42) {
    const last =
      days[days.length - 1];

    const next = new Date(last);

    next.setDate(
      next.getDate() + 1
    );

    days.push(next);
  }

  return days;
}

export function isDateAvailable(
  field: "pickup" | "return",
  date: Date,
  minDate: Date,
  pickupAt: string
) {
  if (
    startOfDay(date) <
    startOfDay(minDate)
  ) {
    return false;
  }

  if (
    field === "return" &&
    pickupAt
  ) {
    return (
      startOfDay(date) >=
      startOfDay(new Date(pickupAt))
    );
  }

  return true;
}

export function isTimeAvailable(
  field: "pickup" | "return",
  time: string,
  selectedDate: Date,
  pickupAt: string
) {
  const [hours, minutes] =
    time.split(":").map(Number);

  const candidate = new Date(
    selectedDate
  );

  candidate.setHours(
    hours,
    minutes,
    0,
    0
  );

  if (
    field === "pickup" &&
    isSameDay(candidate, new Date())
  ) {
    const now = new Date();

    return (
      candidate.getTime() >
      now.getTime()
    );
  }

  if (
    field === "return" &&
    pickupAt
  ) {
    return (
      candidate.getTime() >
      new Date(pickupAt).getTime()
    );
  }

  return true;
}

export function combineDateAndTime(
  date: Date,
  time: string
) {
  const [hours, minutes] =
    time.split(":").map(Number);

  const result = new Date(date);

  result.setHours(
    hours,
    minutes,
    0,
    0
  );

  return result.toISOString();
}

export function getTime(
  iso: string
) {
  const date = new Date(iso);

  return `${date
    .getHours()
    .toString()
    .padStart(2, "0")}:${date
    .getMinutes()
    .toString()
    .padStart(2, "0")}`;
}

export function formatTime(
  time: string,
  locale: string
) {
  const [hours, minutes] =
    time.split(":").map(Number);

  const date = new Date();

  date.setHours(
    hours,
    minutes,
    0,
    0
  );

  return new Intl.DateTimeFormat(
    locale,
    {
      hour: "numeric",
      minute: "2-digit",
    }
  ).format(date);
}

export function getWeekdays(
  locale: string
) {
  const monday = new Date(
    2024,
    0,
    1
  );

  return Array.from(
    { length: 7 },
    (_, index) => {
      const date = new Date(
        monday
      );

      date.setDate(
        monday.getDate() + index
      );

      return new Intl.DateTimeFormat(
        locale,
        {
          weekday: "short",
        }
      ).format(date);
    }
  );
}
