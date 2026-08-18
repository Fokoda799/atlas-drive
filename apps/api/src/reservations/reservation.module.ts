import { Module } from '@nestjs/common';

import { ReservationsService } from './reservations.service';
import { ReservationsController } from './reservations.controller';
import { AuthModule } from '../auth/auth.module';
import { PricingModule } from '../pricing/pricing.module';
import { CarsModule } from '../cars/cars.module';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from '../prisma/prisma.module';
import { ReservationStateService } from './reservation-state.service';

@Module({
  imports: [PrismaModule, JwtModule, CarsModule, PricingModule, AuthModule],
  controllers: [ReservationsController],
  providers: [ReservationsService, ReservationStateService],
})
export class ReservationsModule {}