import { Module } from '@nestjs/common';

import { CarsController } from './cars.controller';
import { CarsService } from './cars.service';
import { CloudinaryModule } from '../cloudinary/cloudinary.module';

@Module({
  imports: [CloudinaryModule],
  controllers: [CarsController],
  providers: [CarsService],
})
export class CarsModule {}
