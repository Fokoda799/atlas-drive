import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";

interface CarAvailabilityBadgeProps {
  availability?: { available: boolean; availableFrom: string | null };
}

export function CarAvailabilityBadge({ availability }: CarAvailabilityBadgeProps) {
  const t = useTranslations("carDetails.availability");

  if (!availability) return null;

  return (
    <Badge variant={availability.available ? "success" : "outline"}>
      {availability.available ? t("available") : t("unavailable")}
    </Badge>
  );
}
