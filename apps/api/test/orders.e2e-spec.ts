import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/configure-app.js';
import { CLOSED_HISTORY_LIMIT } from '../src/orders/orders.service.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

const PIN = 'pin-de-pruebas';

const officeOrder = {
  customer: { name: 'Ana Prueba', phone: '0991234567' },
  delivery: {
    type: 'oficina',
    zoneId: 'centro-norte',
    address: 'Av. Ejemplo N24-100 y Calle Falsa',
    reference: 'Edificio de vidrio azul',
    company: 'Oficina de ejemplo',
    floor: 'Piso 4, oficina 402',
    leaveAtReception: true,
  },
  items: [
    { productId: 'canasta-duo', quantity: 2, selections: { guarnicion: ['patacon'], salsas: ['aji', 'maracuya'] } },
    { productId: 'limonada', quantity: 2, selections: {} },
  ],
  notes: 'Llamar al llegar',
  payment: { method: 'efectivo', cashFor: 3000 },
};

describe('Pedidos (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = configureApp(moduleRef.createNestApplication()) as INestApplication<App>;
    await app.init();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await prisma.order.deleteMany();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/menu devuelve el catálogo', async () => {
    const res = await request(app.getHttpServer()).get('/api/menu').expect(200);
    expect(res.body.products.find((p: { id: string }) => p.id === 'canasta-oficina')).toBeTruthy();
    expect(res.body.zones.length).toBeGreaterThan(0);
  });

  it('crea un pedido a oficina y calcula el total en el servidor', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/orders')
      .send(officeOrder)
      .expect(201);

    expect(res.body.id).toMatch(/^DC-[2-9A-Z]{8}$/);
    expect(res.body).toMatchObject({ status: 'recibido', subtotal: 2800, deliveryFee: 150, total: 2950, deliveryType: 'oficina' });
    // La vista pública no expone datos de contacto.
    expect(res.body.customerPhone).toBeUndefined();
    expect(res.body.address).toBeUndefined();
  });

  it('ignora cualquier precio que mande el navegador', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/orders')
      .send({ ...officeOrder, items: [{ ...officeOrder.items[0], unitPrice: 1 }] })
      .expect(400);
    expect(res.body.message.join(' ')).toMatch(/unitPrice should not exist/);
  });

  it('rechaza opciones inválidas, zonas sin cobertura y pedidos bajo el mínimo', async () => {
    const server = app.getHttpServer();
    await request(server)
      .post('/api/orders')
      .send({ ...officeOrder, items: [{ productId: 'canasta-duo', quantity: 1, selections: { guarnicion: ['papas'], salsas: ['aji', 'ajo', 'tartara'] } }] })
      .expect(400);
    await request(server)
      .post('/api/orders')
      .send({ ...officeOrder, delivery: { ...officeOrder.delivery, zoneId: 'guayaquil' } })
      .expect(400);
    const res = await request(server)
      .post('/api/orders')
      .send({ ...officeOrder, items: [{ productId: 'agua', quantity: 1, selections: {} }] })
      .expect(400);
    expect(res.body.message[0]).toMatch(/mínimo/);
  });

  it('pide empresa solo cuando la entrega es en oficina', async () => {
    const { company, ...homeDelivery } = officeOrder.delivery;
    void company;
    await request(app.getHttpServer()).post('/api/orders').send({ ...officeOrder, delivery: homeDelivery }).expect(400);
    const res = await request(app.getHttpServer())
      .post('/api/orders')
      .send({ ...officeOrder, delivery: { ...homeDelivery, type: 'casa' } })
      .expect(201);
    expect(res.body.deliveryType).toBe('casa');
  });

  it('la cocina necesita el PIN', async () => {
    await request(app.getHttpServer()).get('/api/kitchen/orders').expect(401);
    await request(app.getHttpServer()).get('/api/kitchen/orders').set('x-kitchen-pin', 'otro').expect(401);
  });

  it('la cocina avanza el pedido y el cliente ve el cambio', async () => {
    const server = app.getHttpServer();
    const { body: created } = await request(server).post('/api/orders').send(officeOrder).expect(201);

    const { body: list } = await request(server).get('/api/kitchen/orders').set('x-kitchen-pin', PIN).expect(200);
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ id: created.id, customerPhone: '0991234567', company: 'Oficina de ejemplo', leaveAtReception: true });

    for (const status of ['en_cocina', 'en_camino', 'entregado']) {
      await request(server)
        .patch(`/api/kitchen/orders/${created.id}/status`)
        .set('x-kitchen-pin', PIN)
        .send({ status })
        .expect(200);
    }

    const { body: tracking } = await request(server).get(`/api/orders/${created.id.toLowerCase()}`).expect(200);
    expect(tracking.status).toBe('entregado');
    expect(tracking.events.map((e: { status: string }) => e.status)).toEqual(['recibido', 'en_cocina', 'en_camino', 'entregado']);
  });

  it('no deja saltarse pasos ni cancelar un pedido que ya salió', async () => {
    const server = app.getHttpServer();
    const { body: created } = await request(server).post('/api/orders').send(officeOrder).expect(201);
    const patch = (status: string) =>
      request(server).patch(`/api/kitchen/orders/${created.id}/status`).set('x-kitchen-pin', PIN).send({ status });

    await patch('entregado').expect(409);
    await patch('en_cocina').expect(200);
    await patch('en_camino').expect(200);
    await patch('cancelado').expect(409);
    await patch('volando').expect(400);
  });

  it('rechaza una zona sin cobertura aunque el pedido tenga envío gratis', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/orders')
      .send({
        ...officeOrder,
        delivery: { ...officeOrder.delivery, zoneId: 'guayaquil' },
        items: [{ productId: 'canasta-oficina', quantity: 1, selections: { guarnicion: ['papas'], salsas: ['aji'] } }],
      })
      .expect(400);
    expect(res.body.message[0]).toMatch(/No llegamos/);
  });

  it('muestra todos los pedidos activos aunque haya mucho historial cerrado', async () => {
    const server = app.getHttpServer();
    const { body: active } = await request(server).post('/api/orders').send(officeOrder).expect(201);
    const closedCount = CLOSED_HISTORY_LIMIT + 20;
    await prisma.order.createMany({
      data: Array.from({ length: closedCount }, (_, i) => ({
        id: `DC-CERRADO${i}`,
        status: 'entregado' as const,
        customerName: 'Historial',
        customerPhone: '0990000000',
        deliveryType: 'casa' as const,
        zoneId: 'norte',
        address: 'Dirección de prueba',
        reference: 'Referencia',
        paymentMethod: 'efectivo' as const,
        subtotal: 1000,
        deliveryFee: 150,
        total: 1150,
        estimatedAt: new Date(),
      })),
    });

    const { body: list } = await request(server).get('/api/kitchen/orders').set('x-kitchen-pin', PIN).expect(200);
    expect(list.some((o: { id: string }) => o.id === active.id)).toBe(true);
    expect(list.filter((o: { status: string }) => o.status === 'entregado')).toHaveLength(CLOSED_HISTORY_LIMIT);
  });

  it('aplica un cupón válido y rechaza uno que no corresponde', async () => {
    const server = app.getHttpServer();
    const { body } = await request(server).post('/api/orders').send({ ...officeOrder, couponCode: 'oficina10' }).expect(201);
    expect(body).toMatchObject({ subtotal: 2800, discount: 280, couponCode: 'OFICINA10', deliveryFee: 150, total: 2670 });

    const res = await request(server)
      .post('/api/orders')
      .send({ ...officeOrder, delivery: { ...officeOrder.delivery, type: 'casa' }, couponCode: 'OFICINA10' })
      .expect(400);
    expect(res.body.message[0]).toMatch(/solo para pedidos a oficina/);
  });

  it('responde 404 para un pedido que no existe', async () => {
    await request(app.getHttpServer()).get('/api/orders/DC-NOEXISTE').expect(404);
  });
});
