import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { ReservationsService } from './reservations.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { Role } from '@prisma/client/index-browser';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { AccessTokenGuard } from 'src/auth/guards/access_token.guard';
import { CancelReservationDto } from './dto/cancel-reservation.dto';
import { ListReservationsDto } from './dto/list-reservation.dto';
import { RejectReservationDto } from './dto/rejected-reservation.dto';

@Controller('reservations')
export class ReservationsController {
  constructor(
    private readonly reservationsService: ReservationsService,
  ) {}

  @Post()
  create(@Body() dto: CreateReservationDto) {
    return this.reservationsService.create(dto);
  }

  @Get()
  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  findAll(@Query() dto: ListReservationsDto) {
    return this.reservationsService.findAll(dto);
  }

  @Get(':id')
  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  findOne(@Param('id') id: string) {
    return this.reservationsService.findOne(id);
  }

  @Post(':id/confirm')
  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  confirm(@Param('id') id: string) {
    return this.reservationsService.confirm(id);
  }

  @Post(':id/reject')
  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  reject(
    @Param('id') id: string,
    @Body() dto: RejectReservationDto,
  ) {
    return this.reservationsService.reject(id, dto);
  }

  @Post(':id/cancel')
  @UseGuards(AccessTokenGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.STAFF)
  cancel(
    @Param('id') id: string,
    @Body() dto: CancelReservationDto,
  ) {
    return this.reservationsService.cancel(id, dto);
  }

  // @Post(':id/contact')
  // @UseGuards(AccessTokenGuard, RolesGuard)
  // @Roles(Role.ADMIN, Role.STAFF)
  // recordContact(@Param('id') id: string) {
  //   return this.reservationsService.recordContact(id);
  // }
} 
