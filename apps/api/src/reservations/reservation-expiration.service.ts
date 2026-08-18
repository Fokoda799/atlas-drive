import { Injectable, Logger } from '@nestjs/common';
import { ReservationStatus } from '@prisma/client';
import { Cron } from '@nestjs/schedule';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReservationExpirationService {
  private readonly logger = new Logger(
    ReservationExpirationService.name,
  );

  constructor(
    private readonly prisma: PrismaService,
  ) {}

  @Cron('*/1 * * * *')
  async handleExpiration() {
    await this.expirePendingReservations();
  }

  async expirePendingReservations() {
    const now = new Date();

    const result =
      await this.prisma.reservation.updateMany({
        where: {
          status: ReservationStatus.PENDING,
          expiresAt: {
            lte: now,
          },
        },

        data: {
          status: ReservationStatus.EXPIRED,
        },
      });

    if (result.count > 0) {
      this.logger.log(
        `Expired ${result.count} reservation(s).`,
      );
    }

    return result.count;
  }
}
