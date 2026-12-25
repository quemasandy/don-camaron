# Don Camarón

Tienda en línea de **camarón brosterizado en canastas** con cocina oculta en Quito.
El cliente arma su pedido, elige entrega en oficina o en casa, paga en efectivo al recibir
(o con un pago de prueba) y sigue el estado del pedido en vivo. La cocina tiene su propio
panel para ver los pedidos y avanzarlos hasta la entrega.

| Parte | Tecnología |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 8, React Router 7 |
| Backend | NestJS 12 (ESM), TypeScript, class-validator |
| Base de datos | PostgreSQL 16 con Prisma 7 |
| Pruebas | Vitest, Supertest, Testing Library, Playwright |
| CI | GitHub Actions |

Para entender qué hace y cómo funciona por dentro, empieza por [docs/README.md](docs/README.md):
funcionalidades, flujos paso a paso con diagramas y arquitectura. El sistema de diseño está en
[docs/diseno.md](docs/diseno.md) y el plan original en [docs/PLAN.md](docs/PLAN.md).

## Estructura

```
don-camaron/
├── packages/shared/   Catálogo, precios, reglas y tipos que usan el front y el back
├── apps/api/          API NestJS + Prisma
│   ├── prisma/        Esquema y migraciones de Postgres
│   └── test/          Pruebas e2e de la API contra una base de datos real
├── apps/web/          Tienda en React
├── apps/web/public/fotos/  Fotos de producto (WebP con fondo transparente)
├── tools/fotos/       Generador de las fotos provisionales (Python)
├── e2e/               Prueba de punta a punta con Playwright
└── docker-compose.yml Postgres para desarrollo
```

## Cómo levantarlo en tu máquina

Necesitas **Node 22** y **Docker**.

```bash
# 1. Dependencias
npm install

# 2. Postgres en Docker
npm run db:up

# 3. Variables de entorno de la API
cp apps/api/.env.example apps/api/.env
# Edita KITCHEN_PIN en apps/api/.env y pon un PIN tuyo

# 4. Paquete compartido, cliente de Prisma y tablas
npm run build:shared
npm run db:generate -w @don-camaron/api
npm run db:migrate

# 5. (Opcional) Cuatro pedidos de ejemplo para ver la cocina con movimiento
npm run db:seed

# 6. En dos terminales
npm run dev:api   # http://localhost:3000/api
npm run dev:web   # http://localhost:5173
```

Páginas: menú (`/`), producto (`/producto/:id`), cupones (`/promos`), salsas de la casa (`/secreto`),
nuestro camarón (`/calidad`), historia (`/historia`), marca (`/marca`), carrito, checkout, seguimiento y cocina.

Variables de la API (`apps/api/.env`, copia de `.env.example`):

| Variable | Para qué |
| --- | --- |
| `DATABASE_URL` | Conexión a Postgres. La de ejemplo apunta al de Docker Compose |
| `PORT` | Puerto de la API (3000) |
| `WEB_ORIGIN` | Dominio de la tienda que puede llamar a la API (CORS) |
| `KITCHEN_PIN` | PIN del panel de cocina, mínimo 6 caracteres. Nunca lo subas al repositorio |

La web solo necesita `VITE_API_URL` si la API no está en el mismo dominio (ver `apps/web/.env.example`).
El seed no agrega nada si ya hay pedidos; usa `npm run db:seed -w @don-camaron/api -- --force` para agregarlos igual.
Todos sus datos son inventados.

Abre http://localhost:5173 para la tienda y http://localhost:5173/cocina para el panel de cocina
(entras con el `KITCHEN_PIN` de tu `.env`).

### Modo demo (sin servidor)

```bash
npm run build:demo
```

Genera `apps/web/dist-demo/`: la misma tienda, pero los pedidos se guardan en el navegador.
Sirve para mostrarla sin levantar la API. En la demo el PIN de cocina es `123456`.

## Fotos de producto

Cada producto busca su foto en `apps/web/public/fotos/<id-del-producto>.webp` (por ejemplo
`canasta-duo.webp`). Las que están ahora son **provisionales**: imágenes generadas por código en
`tools/fotos/`, no fotos reales. Para poner las tuyas:

1. Toma la foto desde arriba, con luz lateral, y recórtala con fondo transparente (o fondo hueso `#F7F0E6`).
2. Expórtala en WebP de unos 800 × 800 px y guárdala con el mismo nombre, reemplazando la anterior.
3. Si prefieres otro nombre o formato, pon `image: 'fotos/mi-foto.jpg'` en el producto dentro de
   `packages/shared/src/catalog.ts`.

Si una foto falta o no carga, la tienda muestra la ilustración del producto en su lugar.
Los banners de promociones y las salsas de la casa usan las mismas fotos (`estilo-*.webp` para las salsas).

Para regenerar las provisionales (necesita Python 3 con numpy, scipy y Pillow):

```bash
python3 tools/fotos/escenas.py            # todas
python3 tools/fotos/escenas.py cono-playero
```

## Pruebas

```bash
npm test                                  # shared, web y pruebas unitarias de la API
npm run test:e2e -w @don-camaron/api      # API contra Postgres (crea las tablas en doncamaron_test)
npx playwright install chromium           # una sola vez
npm run test:e2e                          # navegador real: pedido a oficina, cocina y entrega
```

La prueba de la API usa la base `doncamaron_test`, que Docker Compose crea la primera vez que
arranca Postgres. Para usar otra, define `DATABASE_URL_TEST`.

La prueba `apps/web/src/App.test.tsx` recorre el pedido completo en React. Si le das
`API_URL=http://localhost:3000/api` y `KITCHEN_PIN`, también lo hace contra la API real.

## API

| Método | Ruta | Uso |
| --- | --- | --- |
| GET | `/api/health` | Estado del servidor y la base de datos |
| GET | `/api/menu` | Catálogo, zonas de entrega, cupones, reglas, horario y feriados |
| POST | `/api/orders` | Crea un pedido |
| GET | `/api/orders/:id` | Seguimiento público (sin teléfono ni dirección) |
| GET | `/api/kitchen/orders` | Pedidos para la cocina. Header `x-kitchen-pin` |
| PATCH | `/api/kitchen/orders/:id/status` | Avanza o cancela un pedido. Header `x-kitchen-pin` |

Ejemplo:

```bash
curl -X POST http://localhost:3000/api/orders -H 'content-type: application/json' -d '{
  "customer": { "name": "Ana", "phone": "0991234567" },
  "delivery": { "type": "oficina", "zoneId": "norte", "address": "Av. Amazonas y Naciones Unidas",
                "reference": "Torre de vidrio", "company": "Mi empresa", "floor": "Piso 8" },
  "items": [{ "productId": "canasta-duo", "quantity": 1,
              "selections": { "guarnicion": ["papas"], "salsas": ["aji", "tartara"] } }],
  "payment": { "method": "efectivo", "cashFor": 2000 }
}'
```

## Decisiones

- **Los precios los calcula el servidor.** El navegador solo envía producto, cantidad y opciones.
  La API rechaza cualquier campo extra, como un `unitPrice` inventado.
- **Montos en centavos.** `650` es $6,50. Así no hay errores de redondeo con decimales.
- **Un solo catálogo compartido.** `packages/shared` lo usan la web (para mostrar precios al
  instante) y la API (para cobrar). No pueden quedar desincronizados.
- **Prisma** porque el esquema se lee como documentación, genera tipos de TypeScript para cada
  consulta y maneja las migraciones. TypeORM también encaja con Nest, pero sus entidades con
  decoradores mezclan el modelo con la base de datos y los tipos de las consultas son más débiles.
- **Estados con historial.** Cada cambio queda en `OrderEvent`. La API no deja saltarse pasos
  y usa una transacción para que dos personas en cocina no avancen el mismo pedido a la vez.
- **El seguimiento es público pero limitado.** Con el código del pedido se ve el estado y el
  detalle, nunca el teléfono ni la dirección.
- **El panel de cocina usa un PIN** en una variable de entorno. Es suficiente para empezar;
  con más personas conviene pasar a usuarios con contraseña.

## Próximos pasos

- Dominio propio y despliegue en AWS (por ejemplo: web en S3 + CloudFront, API en App Runner o
  ECS, Postgres en RDS).
- Pagos reales con una pasarela local (Payphone, Datafast o Kushki).
- Avisos por WhatsApp al cliente cuando el pedido sale de la cocina.
- Mapa y validación de cobertura por ubicación.
- Administrar el menú y los precios desde la base de datos.
- Fotos reales de los productos para reemplazar las provisionales (ver **Fotos de producto**).
