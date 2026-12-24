# Don Camarón: plan del MVP

Camarón brosterizado en canastas, vendido solo por internet desde una cocina oculta en Quito,
con entrega a domicilio en oficinas y casas.

La referencia de flujo fue un sitio típico de pollo frito con pedidos a domicilio (menú por
categorías, canastas para compartir, combos con bebida a elegir, carrito, dirección y seguimiento).
La marca, los textos, los colores y las ilustraciones de Don Camarón son propios.

## Stack

| Capa | Tecnología | Por qué |
| --- | --- | --- |
| Frontend | React 19 + TypeScript + Vite + React Router | SPA rápida, sin framework pesado para empezar |
| Backend | NestJS + TypeScript | Módulos, inyección de dependencias y validación con DTOs |
| Base de datos | PostgreSQL 16 (Docker Compose en local) | Pedidos con relaciones e historial de estados |
| ORM | Prisma 7 con `@prisma/adapter-pg` | Esquema legible, migraciones y tipos generados |
| Código compartido | `packages/shared` | El catálogo y el cálculo de precios son los mismos en el front y el back |
| Pruebas | Vitest (shared y web), Jest + Supertest (api), Playwright (punta a punta) | |

## Páginas

| Ruta | Qué hace |
| --- | --- |
| `/` | Portada y menú por categorías: canastas, combos, acompañantes, salsas, bebidas, postres |
| (diálogo) | Elegir opciones de un producto: salsas incluidas, bebida del combo, papas o patacones |
| `/carrito` | Revisar cantidades, ver subtotal, envío y mínimo de pedido |
| `/checkout` | Datos de entrega a oficina o casa, zona, referencia, notas y pago simulado |
| `/pedido/:id` | Seguimiento del pedido: recibido, en cocina, en camino, entregado |
| `/cocina` | Panel de cocina protegido con un PIN para ver y avanzar pedidos |

## Modelo de datos

- El **catálogo** (productos, opciones, zonas de entrega) vive en `packages/shared` como código.
  Cambia poco y así el front puede mostrar precios sin esperar al servidor. El servidor vuelve a
  calcular todo al crear el pedido: nunca confía en los precios que envía el navegador.
- Los **pedidos** viven en Postgres:
  - `Order`: código público, estado, cliente, entrega (tipo, zona, dirección, referencia,
    empresa, piso, dejar en recepción), notas, pago, subtotal, envío, total, fechas.
  - `OrderItem`: producto, cantidad, opciones elegidas, precio unitario y total de la línea.
  - `OrderEvent`: historial de estados con la hora de cada cambio.
- Todos los montos se guardan en **centavos** (enteros) para no tener errores de redondeo.

## Endpoints

| Método | Ruta | Uso |
| --- | --- | --- |
| GET | `/api/health` | Comprobar que el servidor responde |
| GET | `/api/menu` | Catálogo, zonas, reglas de envío y horario |
| POST | `/api/orders` | Crear un pedido (valida y calcula precios en el servidor) |
| GET | `/api/orders/:id` | Seguimiento público de un pedido, sin datos de contacto |
| GET | `/api/kitchen/orders` | Pedidos activos para la cocina (header `x-kitchen-pin`) |
| PATCH | `/api/kitchen/orders/:id/status` | Avanzar o cancelar un pedido (header `x-kitchen-pin`) |

## Reglas de negocio de ejemplo

- Pedido mínimo: $3,00 (alcanza para un cono). Envío gratis desde $30,00.
- Zonas de Quito con costo de envío distinto (norte, centro, sur, valles).
- Horario de 11:00 a 21:00 (hora de Ecuador). Fuera de horario se muestra un aviso.
- Estados: `recibido → en_cocina → en_camino → entregado`. Se puede cancelar mientras no salga.
- Pago simulado: efectivo contra entrega (con "¿con cuánto pagas?") o pago de prueba.
  No hay pasarela real ni datos de tarjeta.

## Fuera de este MVP

Pagos reales, cuentas de cliente, notificaciones por WhatsApp, mapa con geolocalización,
administración del menú desde la base de datos y despliegue en AWS.
