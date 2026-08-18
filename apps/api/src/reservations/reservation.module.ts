import { Module } from '@nestjs/common';

import { ReservationsService } from './reservations.service';
import { ReservationsController } from './reservations.controller';
import { AuthModule } from 'src/auth/auth.module';
import { PricingModule } from 'src/pricing/pricing.module';
import { CarsModule } from 'src/cars/cars.module';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from 'src/prisma/prisma.module';
import { ReservationStateService } from './reservation-state.service';

@Module({
  imports: [PrismaModule, JwtModule, CarsModule, PricingModule, AuthModule],
  controllers: [ReservationsController],
  providers: [ReservationsService, ReservationStateService],
})
export class ReservationsModule {}