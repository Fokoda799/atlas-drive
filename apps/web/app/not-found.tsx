import Link from "next/link";
import { getTranslations } from "next-intl/server";

export default async function NotFound() {
  const t = await getTranslations("errors");

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-6">
      <div className="w-full max-w-md text-center">
        <p className="text-6xl font-bold tracking-tight text-primary">
          404
        </p>

        <h1 className="mt-4 text-2xl font-bold text-foreground">
          {t("pageNotFound")}
        </h1>

        <p className="mt-3 text-muted-foreground">
          {t("pageNotFoundDescription")}
        </p>

        <Link
          href="/"
          className="mt-6 inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          {t("backHome")}
        </Link>
      </div>
    </main>
  );
}
