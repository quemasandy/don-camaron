import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { canTransition, quote, RULES, STATUS_LABELS, type OrderStatus } from '@don-camaron/shared';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateOrderDto } from './dto/create-order.dto.js';
import { newOrderCode } from './order-code.js';
import type { OrderWithRelations } from './order.mapper.js';

const include = { items: true, events: { orderBy: { at: 'asc' as const } } };
const ACTIVE: OrderStatus[] = ['recibido', 'en_cocina', 'en_camino'];
export const CLOSED_HISTORY_LIMIT = 50;

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateOrderDto): Promise<OrderWithRelations> {
    // El precio se calcula aquí, con el catálogo del servidor. Lo que mande el navegador no cuenta.
    const q = quote(dto.items, dto.delivery.zoneId, {
      couponCode: dto.couponCode?.trim() || undefined,
      deliveryType: dto.delivery.type,
    });
    if (!q.meetsMinimum) {
      throw new BadRequestException([`El pedido mínimo es de $${(RULES.minOrder / 100).toFixed(2)}.`]);
    }
    if (dto.payment.method === 'efectivo' && dto.payment.cashFor != null && dto.payment.cashFor < q.total) {
      throw new BadRequestException(['El efectivo con el que pagas no cubre el total.']);
    }

    const isOffice = dto.delivery.type === 'oficina';
    return this.prisma.order.create({
      data: {
        id: newOrderCode(),
        customerName: dto.customer.name.trim(),
        customerPhone: dto.customer.phone,
        deliveryType: dto.delivery.type,
        zoneId: dto.delivery.zoneId,
        address: dto.delivery.address.trim(),
        reference: dto.delivery.reference.trim(),
        company: isOffice ? dto.delivery.company?.trim() : null,
        floor: dto.delivery.floor?.trim() || null,
        leaveAtReception: isOffice && !!dto.delivery.leaveAtReception,
        notes: dto.notes?.trim() || null,
        paymentMethod: dto.payment.method,
        cashFor: dto.payment.method === 'efectivo' ? (dto.payment.cashFor ?? null) : null,
        subtotal: q.subtotal,
        discount: q.discount,
        couponCode: q.couponCode,
        deliveryFee: q.deliveryFee,
        total: q.total,
        estimatedAt: new Date(Date.now() + RULES.prepMinutes * 60_000),
        items: {
          create: q.lines.map((l) => ({
            productId: l.productId,
            name: l.name,
            quantity: l.quantity,
            selections: l.selections,
            label: l.label,
            unitPrice: l.unitPrice,
            lineTotal: l.lineTotal,
          })),
        },
        events: { create: [{ status: 'recibido' }] },
      },
      include,
    });
  }

  async findOne(id: string): Promise<OrderWithRelations> {
    const order = await this.prisma.order.findUnique({ where: { id: id.toUpperCase() }, include });
    if (!order) throw new NotFoundException(`No encontramos el pedido ${id}.`);
    return order;
  }

  /**
   * Todos los pedidos activos, sin límite, más los últimos cerrados de las últimas 12 horas.
   * Van en consultas separadas para que el historial nunca deje fuera un pedido pendiente.
   */
  async listForKitchen(): Promise<OrderWithRelations[]> {
    const since = new Date(Date.now() - 12 * 3600_000);
    const [active, closed] = await Promise.all([
      this.prisma.order.findMany({ where: { status: { in: ACTIVE } }, orderBy: { createdAt: 'asc' }, include }),
      this.prisma.order.findMany({
        where: { status: { notIn: ACTIVE }, updatedAt: { gte: since } },
        orderBy: { updatedAt: 'desc' },
        include,
        take: CLOSED_HISTORY_LIMIT,
      }),
    ]);
    return [...active, ...closed.reverse()];
  }

  async updateStatus(id: string, to: OrderStatus): Promise<OrderWithRelations> {
    // Una transacción: leer el estado, validar el paso y guardar el cambio con su evento.
    return this.prisma.$transaction(async (tx) => {
      const current = await tx.order.findUnique({ where: { id }, select: { status: true } });
      if (!current) throw new NotFoundException(`No encontramos el pedido ${id}.`);
      if (!canTransition(current.status, to)) {
        throw new ConflictException(
          `Un pedido ${STATUS_LABELS[current.status].toLowerCase()} no puede pasar a ${STATUS_LABELS[to].toLowerCase()}.`,
        );
      }
      // updateMany con el estado esperado evita que dos personas en cocina avancen el mismo pedido a la vez.
      const { count } = await tx.order.updateMany({ where: { id, status: current.status }, data: { status: to } });
      if (count === 0) throw new ConflictException('El pedido cambió mientras tanto. Actualiza la lista.');
      await tx.orderEvent.create({ data: { orderId: id, status: to } });
      return tx.order.findUniqueOrThrow({ where: { id }, include });
    });
  }
}
