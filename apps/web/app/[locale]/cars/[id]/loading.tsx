import { getTranslations } from "next-intl/server";
import { CarDetailsSkeleton } from "@/components/cars/car-details-skeleton";

export default async function Loading() {
  const t = await getTranslations("carDetailV2");
  return <CarDetailsSkeleton label={t("loading")} />;
}
