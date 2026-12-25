import { IsIn } from 'class-validator';
import { ORDER_STATUSES, type OrderStatus } from '@don-camaron/shared';

export class UpdateStatusDto {
  @IsIn(ORDER_STATUSES as unknown as string[])
  status: OrderStatus;
}
