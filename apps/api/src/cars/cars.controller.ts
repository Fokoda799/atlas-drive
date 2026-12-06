import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Request,
} from '@nestjs/common';
import { UseGuards } from '@nestjs/common';

import { CreateCarDto } from './dto/create-car.dto';
import { CarsService } from './cars.service';
import { AccessTokenGuard } from '../auth/guards/access_token.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Role } from '@prisma/client/edge';
import { Roles } from '../auth/decorators/roles.decorator';
import { UpdateCarDto } from './dto/update-car.dto';
import { CheckCarAvailabilityDto } from './dto/check-car-availability.dto';
import { CreateCarImageDto } from './dto/creat-car-image.dto';
import { UpdateCarImageDto } from './dto/update-car-image.dto';
import { GetCarsDto } from './dto/get-cars.dto';
import { OptionalAccessTokenGuard } from '../auth/guards/optional-auth.guard';
import { BulkCreateCarsDto } from './dto/bulk-create-cars.dto';

@Controller('cars')
export class CarsController {
  constructor(private readonly carsService: CarsService) {}

  @Get()
  findAll(@Query() dto: GetCarsDto) {
    return this.carsService.findAll(dto);
  }

  @Get('available')
  findAvailable(
    @Query() dto: CheckCarAvailabilityDto,
  ) {
    return this.carsService.findAvailable(dto);
  }

  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @Post()
  create(@Body() dto: CreateCarDto) {
    return this.carsService.create(dto);
  }

  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @Post('bulk')
  createBulk(@Body() dto: BulkCreateCarsDto) {
    return this.carsService.createBulk(dto);
  }

  @Get("filters")
  getFilters() {
    return this.carsService.getFilters();
  }

  @Get('sitemap')
  findSitemapCars() {
    return this.carsService.findSitemapCars();
  }

  @Get(':id')
  @UseGuards(OptionalAccessTokenGuard)
  findOne(@Param('id') id: string, @Request() req: any) {
    return this.carsService.findOne(id, req.user?.role || 'user');
  }

  @Get(':id/availability')
  checkAvailability(
    @Param('id') id: string,
    @Query() dto: CheckCarAvailabilityDto,
  ) {
    return this.carsService.checkAvailability(id, dto);
  }

  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateCarDto) {
    return this.carsService.update(id, dto);
  }

  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.carsService.remove(id);
  }

  @Get(':id/images/signature')
  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  getImageUploadSignature(@Param('id') id: string) {
    return this.carsService.getImageUploadSignature(id);
  }

  @Post(':id/images')
  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  createImage(
    @Param('id') id: string,
    @Body() dto: CreateCarImageDto,
  ) {
    return this.carsService.createImage(id, dto);
  }

  @Delete(':id/images/:imageId')
  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  deleteImage(
    @Param('id') id: string,
    @Param('imageId') imageId: string,
  ) {
    return this.carsService.deleteImage(id, imageId);
  }

  @Patch(':id/images/:imageId')
  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  updateImage(
    @Param('id') id: string,
    @Param('imageId') imageId: string,
    @Body() dto: UpdateCarImageDto,
  ) {
    return this.carsService.updateImage(id, imageId, dto);
  }

  // cars.controller.ts — new route, admin-only like the rest of car management
  @Get('media/library')
  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  listMediaLibrary(@Query('cursor') cursor?: string) {
    return this.carsService.listImages(cursor);
  }
}
