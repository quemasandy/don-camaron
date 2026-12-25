# Flujos de trabajo

Cada flujo dice qué ve la persona, qué pasa por dentro y en qué archivo está.

## 1. Pedido de punta a punta

```mermaid
sequenceDiagram
    actor C as Cliente
    participant W as Tienda (React)
    participant A as API (NestJS)
    participant DB as Postgres
    actor K as Cocina

    C->>W: Abre el menú
    W->>A: GET /api/menu
    A-->>W: Catálogo, zonas, cupones, reglas, horario
    C->>W: Elige producto y opciones, "Agregar por $X"
    Note over W: El carrito se guarda en el navegador<br/>y muestra el precio al instante con quote()
    C->>W: Checkout: entrega, zona, datos, pago
    W->>A: POST /api/orders (producto, cantidad, opciones, cupón)
    Note over A: Valida el JSON (DTO) y recalcula<br/>precios con el mismo quote()
    A->>DB: Order + OrderItem + OrderEvent "recibido"
    A-->>W: Pedido con código DC-XXXXXXXX
    W-->>C: Página de seguimiento
    loop cada 5 s
        W->>A: GET /api/orders/:id
    end
    K->>A: GET /api/kitchen/orders (header x-kitchen-pin)
    K->>A: PATCH .../status en_cocina, en_camino, entregado
    A->>DB: Cambia estado y guarda un OrderEvent
    W-->>C: "Entregado. ¡Buen provecho!"
```

Paso a paso:

1. **Menú.** `MenuProvider` (`apps/web/src/state/menu.tsx`) pide `GET /api/menu` una vez y lo comparte con toda la tienda.
2. **Producto.** `ProductPage.tsx` arma las opciones con los grupos del producto (acompañante, salsas, bebida, estilo).
   No deja agregar si falta una opción obligatoria o si eliges más salsas de las permitidas.
3. **Carrito.** `state/cart.tsx` guarda las líneas en `localStorage` (`don-camaron:cart`). El total se calcula con
   `quote()` de `packages/shared/src/pricing.ts`, la misma función que usa el servidor.
4. **Checkout.** `CheckoutPage.tsx` valida en el navegador para dar mensajes rápidos (celular `09XXXXXXXX`,
   dirección, referencia, empresa si es oficina). Los datos a medio llenar se guardan en `sessionStorage`.
5. **Crear el pedido.** El navegador envía solo **producto, cantidad y opciones**, nunca precios.
   En la API, `CreateOrderDto` rechaza cualquier campo extra y `OrdersService.create` vuelve a calcular todo.
   Si el pedido no llega al mínimo o el efectivo no cubre el total, responde 400 con el motivo.
6. **Guardar.** Una sola escritura crea el pedido, sus productos y el primer evento `recibido`.
   El código público (`DC-` y 8 caracteres) sale de `orders/order-code.ts`.
7. **Seguimiento y cocina.** Ver los flujos 4 y 5.

## 2. Cobertura y costo de envío

```mermaid
flowchart TD
    A[Cliente elige zona] --> B{¿La zona existe?}
    B -- No --> X[Error: no llegamos a esa zona]
    B -- Sí --> C{¿Subtotal ≥ $30?}
    C -- Sí --> D[Envío gratis]
    C -- No --> E[Costo de envío de la zona]
    D --> F{¿Llega al pedido mínimo de $3?}
    E --> F
    F -- No --> Y[No deja confirmar]
    F -- Sí --> G[Total = subtotal − descuento + envío]
```

- El envío gratis y el mínimo se miden sobre el subtotal **antes** del cupón.
- Las zonas están en `ZONES` (catálogo compartido): Norte y Centro norte $1,50, Centro $2,00, Norte lejano y Sur $2,50,
  Cumbayá y Tumbaco $3,00.
- `deliveryFeeFor()` revisa **primero** que la zona exista y **después** el envío gratis. Al revés, un pedido grande
  con una zona inventada pasaba gratis; ese error lo encontró la revisión del PR #1 y quedó con prueba.

## 3. Cupones

```mermaid
flowchart LR
    A[Código escrito] --> B{¿Existe?}
    B -- No --> R[Total sin cupón + motivo]
    B -- Sí --> C{¿Cumple el mínimo?}
    C -- No --> R
    C -- Sí --> D{¿Es solo oficina y el pedido va a casa?}
    D -- Sí --> R
    D -- No --> E[Descuento aplicado]
```

- `couponDiscount()` en `pricing.ts`. El carrito muestra el motivo si no aplica, sin romper la página.
- El servidor repite la misma revisión y guarda `discount` y `couponCode` en el pedido.

## 4. Seguimiento

- `OrderPage.tsx` pide `GET /api/orders/:id` cada 5 segundos (`useAsync` con `pollMs` en `lib/hooks.ts`).
- La API responde una vista **pública**: estado, historial, productos y totales, sin teléfono ni dirección
  (`orders/order.mapper.ts`).
- `StatusSteps.tsx` dibuja los pasos: Recibido → En cocina → En camino → Entregado.

## 5. Panel de cocina

```mermaid
stateDiagram-v2
    [*] --> recibido
    recibido --> en_cocina: Empezar a cocinar
    en_cocina --> en_camino: Salió a entregar
    en_camino --> entregado: Marcar entregado
    recibido --> cancelado: Cancelar
    en_cocina --> cancelado: Cancelar
    entregado --> [*]
    cancelado --> [*]
```

1. La cocina escribe el PIN. Cada llamada lleva el header `x-kitchen-pin`.
2. `KitchenPinGuard` (`apps/api/src/kitchen/`) compara el PIN con `KITCHEN_PIN` en tiempo constante
   (`timingSafeEqual`), para que no se pueda adivinar midiendo cuánto tarda la respuesta. Si no coincide: 401.
3. `listForKitchen` trae **todos** los activos y aparte los últimos 50 cerrados. Así un día con muchos pedidos
   entregados no esconde los que están en curso (otro error que encontró la revisión del PR #1).
4. Al tocar un botón, `updateStatus` abre una **transacción**: lee el estado, revisa que el paso sea válido
   (`canTransition`), actualiza solo si el estado sigue siendo el mismo y guarda el evento. Si dos personas tocan
   a la vez, la segunda recibe "El pedido cambió mientras tanto".

## 6. Cambiar una foto

```mermaid
flowchart LR
    A[Foto nueva: cenital, fondo transparente, ~800 px] --> B[Guardarla como apps/web/public/fotos/ID.webp]
    B --> C[La tienda la usa en menú, producto, carrito y banners]
    B -.-> D{¿No carga?}
    D -.-> E[Se muestra la ilustración SVG]
```

- El ID es el del producto en el catálogo, por ejemplo `canasta-duo` o `salsa-aji`. Las salsas de la casa usan `estilo-<id>`.
- `withPhotos()` en `catalog.ts` le pone a cada producto `fotos/<id>.webp` si no tiene otra ruta.
- `components/Picture.tsx` muestra la foto y, si falla, cambia a la ilustración (`onError`).
- Las fotos actuales son provisionales, generadas por `tools/fotos/escenas.py`.

## 7. Datos de ejemplo

```bash
npm run db:seed
```

- `apps/api/src/seed.ts` arranca Nest **sin servidor HTTP** (`createApplicationContext`) y crea cuatro pedidos inventados
  con el mismo `OrdersService` de la API: uno recibido, uno en cocina, uno en camino y uno entregado.
- Si ya hay pedidos no agrega nada. Con `-- --force` los agrega igual.

## 8. Modo demo (la vista previa)

- Con `VITE_DEMO=true` la tienda usa `lib/demo-api.ts` en vez de la API: mismo contrato, pero los pedidos viven en
  `localStorage` (`don-camaron:demo-orders`) y el PIN de cocina es `123456`.
- Sirve para mostrar la tienda sin servidor. No reemplaza a la API real.
