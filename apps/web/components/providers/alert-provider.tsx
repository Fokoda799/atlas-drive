"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";

import { Alert } from "@/components/ui/alert";

type AlertVariant = "success" | "error" | "warning" | "info";

interface AlertData {
  id: number;
  variant: AlertVariant;
  title: string;
  message?: string;
}

interface AlertContextValue {
  showAlert: (
    variant: AlertVariant,
    title: string,
    message?: string
  ) => void;
  dismissAlert: (id: number) => void;
}

const AlertContext = createContext<AlertContextValue | null>(null);

export function AlertProvider({ children }: { children: ReactNode }) {
  const [alerts, setAlerts] = useState<AlertData[]>([]);

  const dismissAlert = useCallback((id: number) => {
    setAlerts((current) =>
      current.filter((alert) => alert.id !== id)
    );
  }, []);

  const showAlert = useCallback(
    (
      variant: AlertVariant,
      title: string,
      message?: string
    ) => {
      const id = Date.now();

      setAlerts((current) => [
        ...current,
        {
          id,
          variant,
          title,
          message,
        },
      ]);

      setTimeout(() => {
        dismissAlert(id);
      }, 5000);
    },
    [dismissAlert]
  );

  return (
    <AlertContext.Provider
      value={{
        showAlert,
        dismissAlert,
      }}
    >
      {children}

      <div
        className="
          pointer-events-none fixed inset-x-4 top-4 z-[9999]
          flex flex-col gap-3
          sm:left-auto sm:right-4 sm:w-[400px]
        "
      >
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className="pointer-events-auto"
          >
            <Alert
              variant={alert.variant}
              title={alert.title}
              message={alert.message}
              onClose={() => dismissAlert(alert.id)}
            />
          </div>
        ))}
      </div>
    </AlertContext.Provider>
  );
}

export function useAlert() {
  const context = useContext(AlertContext);

  if (!context) {
    throw new Error(
      "useAlert must be used inside AlertProvider"
    );
  }

  return context;
}
