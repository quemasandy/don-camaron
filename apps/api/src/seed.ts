import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import type { CreateOrderInput, OrderStatus } from '@don-camaron/shared';
import { AppModule } from './app.module.js';
import { OrdersService } from './orders/orders.service.js';
import { PrismaService } from './prisma/prisma.service.js';

/**
 * Pedidos de ejemplo para ver el panel de cocina con movimiento.
 *
 * Usa un "application context" de Nest: arranca los módulos y la inyección de dependencias
 * sin levantar el servidor HTTP. Así el seed pasa por el mismo OrdersService que la API,
 * con los mismos precios y las mismas reglas.
 *
 * Todos los datos son inventados. No pongas aquí datos de clientes reales.
 */
const SAMPLES: Array<{ order: CreateOrderInput; advanceTo: OrderStatus[] }> = [
  {
    order: {
      customer: { name: 'Cliente de prueba 1', phone: '0990000001' },
      delivery: {
        type: 'oficina',
        zoneId: 'norte',
        address: 'Av. de prueba N00-01 y Calle Demo',
        reference: 'Torre de ejemplo, junto a la farmacia',
        company: 'Oficina Demo S.A.',
        floor: 'Piso 7',
        leaveAtReception: true,
      },
      items: [
        { productId: 'canasta-oficina', quantity: 1, selections: { guarnicion: ['papas'], salsas: ['tartara', 'aji', 'maracuya', 'ajo'] } },
      ],
      couponCode: 'OFICINA10',
      payment: { method: 'prueba' },
    },
    advanceTo: ['en_cocina'],
  },
  {
    order: {
      customer: { name: 'Cliente de prueba 2', phone: '0990000002' },
      delivery: { type: 'casa', zoneId: 'centro-norte', address: 'Calle de ejemplo E0-02', reference: 'Casa de rejas negras' },
      items: [
        { productId: 'cono-playero', quantity: 2, selections: { guarnicion: ['patacon'], bebida: ['naranjilla'], salsas: ['aji'] } },
        { productId: 'papas-patacon', quantity: 1, selections: {} },
      ],
      payment: { method: 'efectivo', cashFor: 2000 },
    },
    advanceTo: [],
  },
  {
    order: {
      customer: { name: 'Cliente de prueba 3', phone: '0990000003' },
      delivery: { type: 'casa', zoneId: 'valles', address: 'Conjunto de prueba, casa 3', reference: 'Entrada por la garita' },
      items: [
        { productId: 'canasta-familiar', quantity: 1, selections: { guarnicion: ['papas-patacon'], salsas: ['tartara', 'aji', 'maracuya'], estilo: ['banado-aji'] } },
      ],
      payment: { method: 'prueba' },
    },
    advanceTo: ['en_cocina', 'en_camino'],
  },
  {
    order: {
      customer: { name: 'Cliente de prueba 4', phone: '0990000004' },
      delivery: { type: 'oficina', zoneId: 'norte', address: 'Av. de prueba 400', reference: 'Edificio de vidrio', company: 'Coworking Demo' },
      items: [{ productId: 'combo-almuerzo', quantity: 3, selections: { bebida: ['limonada'], salsas: ['tartara'] } }],
      payment: { method: 'efectivo' },
    },
    advanceTo: ['en_cocina', 'en_camino', 'entregado'],
  },
];

async function main() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });
  try {
    const prisma = app.get(PrismaService);
    const orders = app.get(OrdersService);
    const existing = await prisma.order.count();
    if (existing > 0 && !process.argv.includes('--force')) {
      console.log(`Ya hay ${existing} pedidos. No agrego más (usa --force para agregarlos igual).`);
      return;
    }
    for (const { order, advanceTo } of SAMPLES) {
      const created = await orders.create(order);
      for (const status of advanceTo) await orders.updateStatus(created.id, status);
      console.log(`${created.id}  ${order.customer.name}  ${advanceTo.at(-1) ?? 'recibido'}`);
    }
    console.log('Listo: abre /cocina para verlos.');
  } finally {
    await app.close();
  }
}

await main();
