import { getTranslations } from "next-intl/server";
import { AppLoading } from "@/components/loading/app-loading";

/** Shown immediately while the cars route fetches a new set of results. */
export default async function Loading() {
  const t = await getTranslations("cars");

  return <AppLoading message={t("loading")} />;
}
