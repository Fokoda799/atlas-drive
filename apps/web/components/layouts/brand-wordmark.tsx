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
    <span dir="auto" className={cn("inline-flex items-center gap-1", className)}>
      <>
        <Image
          src="/images/kelvo-symbol.png"
          alt=""
          aria-hidden="true"
          width={40}
          height={40}
          className={cn("brand-symbol-regular h-8 w-8 md:h-10 md:w-10  shrink-0 object-contain", symbolClassName)}
        />
        <Image
          src="/images/kelvo-symbol-reverse.png"
          alt=""
          aria-hidden="true"
          width={40}
          height={40}
          className={cn("brand-symbol-reverse h-8 w-8 md:h-10 md:w-10 shrink-0 object-contain", symbolClassName)}
        />
      </>
      <span className="whitespace-nowrap md:text-xl text-md tracking-tight selection:text-primary">
        <span className="font-semibold">Kelvo</span>
        <span className="font-light">Cars</span>
      </span>
    </span>
  );
}
