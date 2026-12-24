import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { MAX_QUANTITY, PHONE_PATTERN, type CreateOrderInput, type DeliveryType, type PaymentMethod } from '@don-camaron/shared';

// Los DTOs describen la forma exacta del JSON que acepta la API.
// ValidationPipe (en configure-app.ts) los usa para rechazar peticiones mal formadas con un 400.

export class CustomerDto {
  @IsString()
  @MinLength(2, { message: 'Escribe tu nombre.' })
  @MaxLength(60)
  name: string;

  @Matches(PHONE_PATTERN, { message: 'El celular debe tener el formato 09XXXXXXXX.' })
  phone: string;
}

export class DeliveryDto {
  @IsIn(['oficina', 'casa'])
  type: DeliveryType;

  @IsString()
  @IsNotEmpty({ message: 'Elige tu zona.' })
  zoneId: string;

  @IsString()
  @MinLength(5, { message: 'Escribe la dirección completa.' })
  @MaxLength(160)
  address: string;

  @IsString()
  @MinLength(3, { message: 'Agrega una referencia para el repartidor.' })
  @MaxLength(160)
  reference: string;

  // Solo es obligatorio cuando la entrega es en una oficina.
  @ValidateIf((d: DeliveryDto) => d.type === 'oficina')
  @IsString()
  @MinLength(2, { message: 'Escribe el nombre de la empresa o del edificio.' })
  @MaxLength(80)
  company?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  floor?: string;

  @IsOptional()
  @IsBoolean()
  leaveAtReception?: boolean;
}

export class OrderItemDto {
  @IsString()
  @IsNotEmpty()
  productId: string;

  @IsInt()
  @Min(1)
  @Max(MAX_QUANTITY)
  quantity: number;

  // La forma interna (grupo -> opciones) la valida el cálculo de precios compartido.
  @IsObject()
  selections: Record<string, string[]>;
}

export class PaymentDto {
  @IsIn(['efectivo', 'prueba'])
  method: PaymentMethod;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100_000)
  cashFor?: number;
}

export class CreateOrderDto implements CreateOrderInput {
  @ValidateNested()
  @Type(() => CustomerDto)
  customer: CustomerDto;

  @ValidateNested()
  @Type(() => DeliveryDto)
  delivery: DeliveryDto;

  @ArrayMinSize(1, { message: 'El carrito está vacío.' })
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @IsOptional()
  @IsString()
  @MaxLength(300)
  notes?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  couponCode?: string;

  @ValidateNested()
  @Type(() => PaymentDto)
  payment: PaymentDto;
}
