import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import type { OrderTracking } from '@don-camaron/shared';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { toTracking } from './order.mapper.js';
import { OrdersService } from './orders.service.js';

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  async create(@Body() dto: CreateOrderDto): Promise<OrderTracking> {
    return toTracking(await this.orders.create(dto));
  }

  @Get(':id')
  async track(@Param('id') id: string): Promise<OrderTracking> {
    return toTracking(await this.orders.findOne(id));
  }
}
