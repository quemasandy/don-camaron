# Arquitectura

```mermaid
flowchart LR
    subgraph Navegador
        W[Tienda React<br/>apps/web]
    end
    subgraph Servidor
        A[API NestJS<br/>apps/api]
    end
    DB[(Postgres<br/>Docker en local)]
    S[[Catálogo y reglas<br/>packages/shared]]

    W -- "HTTP /api (JSON)" --> A
    A -- "Prisma" --> DB
    S -. lo importan .-> W
    S -. lo importan .-> A
```

Tres piezas y una pieza compartida:

| Pieza | Tecnología | Qué hace |
| --- | --- | --- |
| `packages/shared` | TypeScript puro | Catálogo, precios (`quote`), reglas, estados y tipos. Lo usan la web y la API |
| `apps/web` | React 19, Vite 8, React Router 7 | Todo lo que ve el cliente y la cocina |
| `apps/api` | NestJS 12, class-validator, Prisma 7 | Valida, cobra (calcula) y guarda pedidos; protege la cocina |
| Postgres 16 | Docker Compose en local | Pedidos, sus productos y el historial de estados |

**El menú no está en la base de datos.** Vive en `packages/shared/src/catalog.ts`. Es más simple mientras el menú
cambie poco y lo cambie alguien que sabe programar. Cuando haga falta editarlo desde una pantalla, pasa a tablas.

## Front: `apps/web/src`

```
main.tsx            Arranque
App.tsx             Rutas y providers (Api > Menu > Delivery > Cart > Router)
lib/
  api.ts            Cliente HTTP de la API (httpApi)
  demo-api.ts       La misma interfaz, guardando en el navegador (modo demo)
  api-context.tsx   Elige una u otra según VITE_DEMO
  hooks.ts          useAsync (carga y refresco cada N ms) y useStoredState (guardar en el navegador)
state/
  menu.tsx          Menú compartido
  delivery.tsx      Oficina o casa y zona
  cart.tsx          Carrito, cupón y total
pages/              Una por ruta: MenuPage, ProductPage, CartPage, CheckoutPage, OrderPage, KitchenPage…
components/         Layout, ProductTile, Picture, PromoCarousel, Stepper, Summary, StatusSteps, Logo, Marks…
styles.css          Sistema de diseño (variables de color, letra, radios, sombras)
```

Ideas de React que vale la pena mirar:

- **Context** para el estado que comparten muchas páginas (menú, entrega, carrito). Separados, para que cambiar la zona
  no vuelva a pintar el carrito.
- **Una interfaz `Api` con dos implementaciones** (HTTP y demo). Las páginas no saben cuál usan.
- **`useAsync` con refresco**: el seguimiento y la cocina se actualizan solos cada 5 segundos.
- **Plan B en las imágenes**: `Picture` cae a la ilustración si la foto falla.

## API: `apps/api/src`

```
main.ts                 Arranca el servidor HTTP
configure-app.ts        Prefijo /api, ValidationPipe y filtro de errores de precio
app.module.ts           Junta los módulos
config/                 Valida las variables de entorno al arrancar
prisma/                 PrismaService (un solo cliente para toda la app)
health/                 GET /api/health
menu/                   GET /api/menu
orders/                 POST /api/orders, GET /api/orders/:id
  dto/                  Forma exacta del JSON aceptado
  orders.service.ts     Crear, listar para cocina, cambiar estado
  order.mapper.ts       Qué se muestra en público y qué ve la cocina
kitchen/                GET y PATCH para la cocina, protegidos por KitchenPinGuard
seed.ts                 Pedidos de ejemplo
```

Ideas de NestJS que vale la pena mirar:

- **Módulos, controladores y servicios**: el controlador recibe la petición, el servicio tiene la lógica,
  y Nest inyecta las dependencias por el constructor.
- **DTOs con class-validator** y un `ValidationPipe` global con `whitelist` y `forbidNonWhitelisted`:
  la API rechaza campos que no conoce, como un precio inventado.
- **Guards** para proteger rutas (`KitchenPinGuard`).
- **Filtros de excepciones** para convertir errores del cálculo de precios en un 400 claro.
- **Application context** para usar los servicios sin servidor (el seed).

### Endpoints

| Método | Ruta | Uso |
| --- | --- | --- |
| GET | `/api/health` | Estado del servidor y la base |
| GET | `/api/menu` | Catálogo, zonas, cupones, reglas, horario y feriados |
| POST | `/api/orders` | Crea un pedido |
| GET | `/api/orders/:id` | Seguimiento público |
| GET | `/api/kitchen/orders` | Pedidos para la cocina (`x-kitchen-pin`) |
| PATCH | `/api/kitchen/orders/:id/status` | Avanza o cancela (`x-kitchen-pin`) |

## Base de datos: `apps/api/prisma`

```mermaid
erDiagram
    Order ||--o{ OrderItem : tiene
    Order ||--o{ OrderEvent : historial
    Order {
        string id "DC-XXXXXXXX"
        enum status "recibido, en_cocina, en_camino, entregado, cancelado"
        string customerName
        string customerPhone
        enum deliveryType "oficina, casa"
        string zoneId
        string address
        int subtotal "centavos"
        int discount
        int deliveryFee
        int total
        datetime estimatedAt
    }
    OrderItem {
        string productId
        string name
        int quantity
        json selections "grupo -> opciones"
        int unitPrice
        int lineTotal
    }
    OrderEvent {
        enum status
        datetime at
    }
```

- `schema.prisma` es la fuente de verdad. Cada cambio se aplica con `npm run db:migrate`, que crea una migración
  en `prisma/migrations/` (hay dos: `init` y `cupones`).
- `OrderItem` guarda el **nombre y el precio del momento**: si mañana cambia el precio, el pedido de ayer no cambia.
- El cliente de Prisma se genera en `src/generated/prisma` (no se sube al repositorio).

## Pruebas

| Dónde | Qué prueba | Comando |
| --- | --- | --- |
| `packages/shared` | Precios, cupones, zonas, horarios, opciones del cono (sin chifles) | `npm test` |
| `apps/web` | Pedido completo en React, cupón, búsqueda, cocina, carrusel, foto que no carga | `npm test` |
| `apps/api/test` | La API contra un Postgres real (`doncamaron_test`) | `npm run test:e2e -w @don-camaron/api` |
| `e2e/` | Navegador real: pedido a oficina, cocina y entrega | `npm run test:e2e` |
| GitHub Actions | Todo lo anterior en cada PR | `.github/workflows/ci.yml` |

## Seguridad y datos

- Los precios los calcula el servidor; el navegador nunca manda precios.
- El seguimiento es público pero sin teléfono ni dirección.
- La cocina usa un PIN en variable de entorno, comparado en tiempo constante. Para más personas, conviene usuarios con contraseña.
- No hay secretos en el código: `.env` está en `.gitignore` y solo se sube `.env.example`.
- El pago es de prueba. Con una pasarela real, el cobro se confirma en el servidor, no en el navegador.

## Hacia producción

Una forma razonable en AWS: la web (archivos estáticos) en S3 + CloudFront, la API en App Runner o ECS,
Postgres en RDS, las variables en Secrets Manager y un dominio propio. Antes de abrir al público: pasarela de pago real,
usuarios para la cocina y avisos por WhatsApp.
