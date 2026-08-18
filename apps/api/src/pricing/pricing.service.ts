import { Injectable } from '@nestjs/common';

@Injectable()
export class PricingService {
  calculateCustomerPrice(
    basePricePerDay: number,
    markupRate: number,
  ): number {
    const price =
      basePricePerDay * (1 + markupRate / 100);

    return Number(price.toFixed(2));
  }

  calculateTotal(
    customerPricePerDay: number,
    rentalDays: number,
  ): number {
    return Number(
      (customerPricePerDay * rentalDays).toFixed(2),
    );
  }
}
