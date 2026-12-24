import { Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import type { KitchenOrder } from '@don-camaron/shared';
import { UpdateStatusDto } from '../orders/dto/update-status.dto.js';
import { toKitchen } from '../orders/order.mapper.js';
import { OrdersService } from '../orders/orders.service.js';
import { KitchenPinGuard } from './kitchen-pin.guard.js';

@Controller('kitchen/orders')
@UseGuards(KitchenPinGuard)
export class KitchenController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  async list(): Promise<KitchenOrder[]> {
    return (await this.orders.listForKitchen()).map(toKitchen);
  }

  @Patch(':id/status')
  async setStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto): Promise<KitchenOrder> {
    return toKitchen(await this.orders.updateStatus(id, dto.status));
  }
}
