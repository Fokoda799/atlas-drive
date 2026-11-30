import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandWordmarkProps {
  className?: string;
  symbolClassName?: string;
  reverseSymbol?: boolean;
}

export function BrandWordmark({
  className,
  symbolClassName,
  reverseSymbol = false,
}: BrandWordmarkProps) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      {reverseSymbol ? (
        <Image
          src="/images/kelvo-symbol-reverse.png"
          alt=""
          aria-hidden="true"
          width={40}
          height={40}
          className={cn("h-9 w-9 shrink-0 object-contain", symbolClassName)}
        />
      ) : (
        <>
          <Image
            src="/images/kelvo-symbol.png"
            alt=""
            aria-hidden="true"
            width={40}
            height={40}
            className={cn("brand-symbol-regular h-9 w-9 shrink-0 object-contain", symbolClassName)}
          />
          <Image
            src="/images/kelvo-symbol-reverse.png"
            alt=""
            aria-hidden="true"
            width={40}
            height={40}
            className={cn("brand-symbol-reverse h-9 w-9 shrink-0 object-contain", symbolClassName)}
          />
        </>
      )}
      <span className="whitespace-nowrap text-lg tracking-tight">
        <span className="font-semibold">Kelvo</span>{" "}
        <span className="font-light">Cars</span>
      </span>
    </span>
  );
}
