import { Module } from '@nestjs/common';
import { OrdersModule } from '../orders/orders.module.js';
import { KitchenController } from './kitchen.controller.js';
import { KitchenPinGuard } from './kitchen-pin.guard.js';

@Module({
  imports: [OrdersModule],
  controllers: [KitchenController],
  providers: [KitchenPinGuard],
})
export class KitchenModule {}
