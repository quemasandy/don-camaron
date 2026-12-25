# Funcionalidades

Don Camarón es una cocina oculta en Quito: no tiene local, solo entrega. La tienda tiene tres públicos.

| Quién | Dónde | Para qué |
| --- | --- | --- |
| Cliente | La tienda (`/`) | Ver el menú, armar su pedido, pagar al recibir y seguirlo |
| Cocina | Panel de cocina (`/cocina`) | Ver los pedidos que llegan y avanzarlos hasta la entrega |
| Dueño | Código y documentación | Cambiar menú, precios, zonas, cupones, horarios y fotos |

## Cliente

### Encontrar qué pedir

- **Menú** (`/`): banners de promociones que se deslizan, el bloque "¿Cómo quieres pedir hoy?" (oficina o casa),
  y el menú por categorías: conos, canastas, combos, acompañantes, salsas, bebidas y postres.
- **Buscador** en la cabecera: filtra el menú por nombre o descripción.
- **Barra de entrega** debajo de la cabecera: oficina o casa y la zona. Se recuerda en el navegador
  y el checkout la usa ya llena.
- **Producto** (`/producto/:id`): foto grande, precio, opciones y la barra fija abajo con − 1 + y "Agregar por $X".
  Las opciones dependen del producto:
  - **Acompañante:** papas fritas, patacón o papas de patacón (+$0,50). No hay chifles.
  - **Salsas:** tártara, ají de la casa, maracuyá picante, ajo y limón. Cada producto dice cuántas puedes elegir.
  - **Bebida** en conos y combos.
  - **Estilo de la casa** (opcional) en canastas: bañado en ají, al ajillo, glaseado de maracuyá o doble crocante.
- **Promos y cupones** (`/promos`): cupones vigentes y el campo "¿Tienes un código?".
- **Salsas de la casa** (`/secreto`): el "menú que no está a la vista". Cada estilo abre la Canasta Dúo con ese estilo ya elegido.
- **Nuestro camarón** (`/calidad`) e **Historia** (`/historia`): de dónde viene el producto y la marca.
  Sus textos son de ejemplo y están marcados así.

### Comprar

- **Carrito** (`/carrito`): cambiar cantidades, quitar productos, aplicar cupón y ver subtotal, descuento, envío y total.
  El carrito se guarda en el navegador: si cierras la pestaña, sigue ahí.
- **Checkout** (`/checkout`): entrega en oficina (empresa, piso, "pueden dejarlo en recepción") o en casa,
  zona, dirección, referencia, nombre y celular. Pago en **efectivo al recibir** (con cuánto pagas, para el vuelto)
  o **pago de prueba**. No hay pasarela real todavía.
- Al confirmar, el servidor vuelve a calcular todo y devuelve un **código de pedido** como `DC-7K3Q9M2A`.

### Seguir el pedido

- **Seguimiento** (`/pedido/:id`): estado en vivo (se actualiza cada 5 segundos), hora estimada de entrega
  y el detalle del pedido. No muestra teléfono ni dirección.
- **Buscar mi pedido** (`/pedido`): pegas el código. La tienda también recuerda tu último pedido.

### Reglas que el cliente nota

| Regla | Valor actual | Dónde se cambia |
| --- | --- | --- |
| Pedido mínimo | $3,00 | `RULES.minOrder` en `packages/shared/src/catalog.ts` |
| Envío gratis | Desde $30 | `RULES.freeDeliveryFrom` |
| Tiempo de preparación | 45 minutos | `RULES.prepMinutes` |
| Horario | 11:00 a 21:00, hora de Ecuador | `HOURS` |
| Feriados | 24, 25 y 31 de diciembre y 1 de enero | `SPECIAL_HOURS` |
| Zonas y costo de envío | 6 zonas, de $1,50 a $3,00 | `ZONES` |
| Cupones | `OFICINA10` (10 % a oficinas desde $25), `CAMARON2` ($2 desde $12) | `COUPONS` |

Todos los montos van en **centavos** en el código: `650` es $6,50.

## Cocina

- **Panel de cocina** (`/cocina`): se entra con un PIN. En el servidor es la variable `KITCHEN_PIN`;
  en la vista previa demo es `123456`. El PIN se guarda solo mientras la pestaña está abierta.
- Muestra los pedidos activos (recibidos, en cocina, en camino), del más antiguo al más nuevo,
  y debajo los últimos 50 cerrados. Se actualiza cada 5 segundos.
- Cada ticket trae: código, hora, productos con sus opciones, tipo de entrega, dirección y referencia,
  teléfono, forma de pago, cupón y total.
- Botones por estado: **Empezar a cocinar** → **Salió a entregar** → **Marcar entregado**.
  Se puede **cancelar** mientras está recibido o en cocina.
- Si la conexión falla, el panel avisa y sigue mostrando la última lista que tenía, en vez de quedarse en blanco.

## Dueño

- **Marca** (`/marca`): las tres direcciones de logo, la paleta, el cono y la funda de ejemplo, y las líneas
  secundarias para elegir.
- **Menú, precios, zonas, cupones, horarios:** todo vive en `packages/shared/src/catalog.ts`. Al cambiarlo,
  la tienda y la API se enteran a la vez porque las dos leen ese mismo archivo.
- **Fotos:** `apps/web/public/fotos/<id>.webp`. Reemplazas el archivo y listo (ver [flujos.md](flujos.md#cambiar-una-foto)).
- **Pedidos de ejemplo:** `npm run db:seed` llena la cocina con cuatro pedidos inventados.

## Lo que todavía no hace

- Pagos reales (pasarela local como Payphone, Datafast o Kushki).
- Avisos por WhatsApp.
- Cobertura por mapa: hoy la zona la elige el cliente de una lista.
- Usuarios de cocina con contraseña: hoy es un PIN compartido.
- Editar el menú desde una pantalla: hoy se cambia en el código.
- Estar en internet: corre en tu máquina; el despliegue en AWS es el siguiente paso.
