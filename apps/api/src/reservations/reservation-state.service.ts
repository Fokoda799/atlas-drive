import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { ReservationStatus } from '@prisma/client';

@Injectable()
export class ReservationStateService {
  assertCanConfirm(status: ReservationStatus) {
    if (status !== ReservationStatus.PENDING) {
      throw new BadRequestException({
        code: 'INVALID_RESERVATION_STATUS',
        message: 'Only pending reservations can be confirmed.',
      });
    }
  }

  assertCanReject(status: ReservationStatus) {
    if (
      status !== ReservationStatus.PENDING &&
      status !== ReservationStatus.WAITING
    ) {
      throw new BadRequestException({
        code: 'INVALID_RESERVATION_STATUS',
        message:
          'Only pending or waiting reservations can be rejected.',
      });
    }
  }

  assertCanCancel(status: ReservationStatus) {
    if (
      status !== ReservationStatus.PENDING &&
      status !== ReservationStatus.WAITING &&
      status !== ReservationStatus.CONFIRMED
    ) {
      throw new BadRequestException({
        code: 'INVALID_RESERVATION_STATUS',
        message:
          'This reservation cannot be cancelled.',
      });
    }
  }

  assertCanPromote(status: ReservationStatus) {
    if (status !== ReservationStatus.WAITING) {
      throw new BadRequestException({
        code: 'INVALID_RESERVATION_STATUS',
        message:
          'Only waiting reservations can be promoted.',
      });
    }
  }
}
