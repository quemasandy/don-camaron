# Sistema de diseño de Don Camarón

Este documento explica cada decisión visual de la tienda. Los valores viven como tokens en
`apps/web/src/styles.css` (bloque `:root`), y el tablero con las direcciones de logo,
paletas y empaques está en la página `/marca` de la tienda.

## Lo que tomamos de las referencias

Andy compartió capturas de KFC Ecuador, Jack in the Box, In-N-Out y Bubba Gump. De ellas tomamos
**patrones de uso**, nunca marca, nombres, logos, fotos ni textos.

| Referencia | Patrón | Dónde está en Don Camarón |
| --- | --- | --- |
| KFC Ecuador | Barra inferior fija: Inicio, Promos, Carrito, Perfil | `.tabbar` en móvil: Inicio, Promos, Carrito, Mis pedidos |
| KFC Ecuador | Buscador arriba y selector de entrega y ubicación | Buscador en la cabecera y barra Oficina / Casa + zona |
| KFC Ecuador | "¿Cómo quieres ordenar hoy?" con botones grandes | Bloque "¿Cómo quieres pedir hoy?": A la oficina, A la casa, Cupones |
| KFC Ecuador | Página de producto con foto grande, − 1 + y "Agregar $X" fijo abajo | `/producto/:id` con barra de compra fija |
| KFC Ecuador | Cupones con "¿Tienes un código?" | `/promos` |
| KFC Ecuador (cono) | Producto de mano, precio de entrada bajo, afiche rojo con el producto en diagonal y precio enorme | Cono Playero a $3,49 y los banners del carrusel |
| Jack in the Box | "Pedir ahora" siempre visible | Botón dorado en la cabecera |
| In-N-Out | Menú corto, varios rojos, fotos pulidas, menú "no tan secreto", páginas de calidad | Paleta de rojos, `/secreto`, `/calidad` |
| Bubba Gump | Marca contada como historia, presentación en balde | `/historia`, canastas |

Para no parecernos a ninguna: no usamos rojo con negro y letra cursiva inclinada (KFC), ni rojo
con amarillo y palmeras (In-N-Out), ni azul con crema, camarón con gorra y la palabra "Shrimp
Company" (Bubba Gump).

## Color

### Paleta principal: rojos

| Token | Hex | Uso |
| --- | --- | --- |
| `--aji` | `#C8261C` | Cabecera, botones, la acción principal |
| `--vino` | `#6E1010` | Bandas profundas, promos secundarias |
| `--tomate` | `#E0442D` | El camarón y las ilustraciones; nunca lleva texto blanco encima |
| `--dorado` | `#F2B33D` | Acento: precios en promos, "Pedir ahora", la costra dorada |
| `--hueso` | `#F7F0E6` | Fondo general, neutro cálido |
| `--carbon` | `#1A0F0E` | Texto, pie de página, barra inferior |

Usamos tres rojos y no uno porque un solo rojo plano se ve "de plantilla"; con tres tonos hay
jerarquía (el más vivo para actuar, el más profundo para fondos grandes) sin salir de la marca.

### Paleta alternativa: mar

`#0F3B5F` (mar), `#2C6E91` (ola), `#F4F8FB` (espuma), con el camarón siempre en rojo y el dorado
de acento. Sirve para campañas, fundas o una línea de producto distinta. No la usamos en la
tienda para que la marca no se divida en dos.

### Contraste

| Combinación | Contraste | Resultado |
| --- | --- | --- |
| Blanco sobre `--aji` | 5,6 : 1 | Pasa WCAG AA para texto normal |
| Blanco sobre `--vino` | 12 : 1 | Pasa AAA |
| `--carbon` sobre `--hueso` | 16,6 : 1 | Pasa AAA |
| `--carbon` sobre `--dorado` | 10 : 1 | Pasa AAA |
| `--dorado` sobre `--aji` | 3 : 1 | Solo para precios enormes de las promos, como texto grande |
| Blanco sobre `--tomate` | 4,2 : 1 | No llega a AA en texto normal; por eso no lo usamos con texto |

### ¿El rojo hace que la gente compre más? Lo que sí y lo que no se sabe

- **Sí está bien respaldado:** el color cambia lo que esperamos de la comida (su sabor,
  frescura y tipo). Charles Spence lo revisa en
  [On the psychological impact of food colour](https://flavourjournal.biomedcentral.com/articles/10.1186/s13411-015-0031-3) (*Flavour*, 2015).
  Por eso ilustramos el camarón dorado y la costra cálida: comunica "frito y crocante".
- **Sí:** el rojo se percibe como emocionante y enérgico. Labrecque y Milne lo midieron con marcas en
  [Exciting red and competent blue](https://link.springer.com/content/pdf/10.1007/s11747-010-0245-y.pdf)
  (*Journal of the Academy of Marketing Science*, 2012).
- **Es más convención que ciencia:** "el rojo da hambre". No hay evidencia sólida de que ver
  rojo aumente el apetito o las ventas por sí solo. Un estudio encontró lo contrario: la gente
  comió **menos** de un plato rojo que de uno azul o blanco
  ([Genschow, Reutner y Wänke, *Appetite*, 2012](https://pubmed.ncbi.nlm.nih.gov/22245725)).
  La revisión de Elliot y Maier
  ([*Annual Review of Psychology*, 2014](https://pubmed.ncbi.nlm.nih.gov/23808916/)) concluye que
  la psicología del color es un campo joven, con muchos efectos chicos o que no se repiten.
- **Lo que sí funciona del rojo en comida rápida:** es una convención del sector. La gente ya lo
  asocia con comida frita, rápida y para llevar, y un botón rojo sobre fondo claro se ve primero.
  Usamos el rojo por eso: reconocimiento de categoría y contraste, no por un efecto mágico.

Conclusión práctica: la foto del producto, el precio claro y un botón visible venden más que
cualquier tono. El color ayuda a que eso se vea rápido.

## Tipografía

- **Anton** (condensada, en mayúsculas) para títulos, nombres de producto y precios. Cabe mucho
  en un celular y se lee como afiche de comida. Es recta: no usamos cursivas inclinadas para no
  parecernos a otra cadena.
- **Figtree** para leer: descripciones, formularios, botones. Clara a 14 px.
- Nada de letras redondeadas o "divertidas": hacían que la página se viera infantil.
- Escala fluida: de 16 px el texto hasta 104 px los precios de las promos (`--step-*`).

## Forma y espacio

- Radios pequeños (4 y 6 px). Los radios grandes y las píldoras en todo daban un aire de juguete.
- Sombras suaves y largas en lugar de bordes gruesos.
- Espacio en escala de 4 px (`--s1` a `--s8`) y mucho aire entre secciones.
- Títulos de categoría con una línea gruesa debajo, como un menú impreso.

## Logo

Tres direcciones para elegir, todas en la página `/marca`:

1. **Wordmark**: "DON CAMARÓN" en Anton con un camarón geométrico de tres formas (arco segmentado,
   cola y antena). Es la que usa la tienda hoy.
2. **Letrero de muelle**: una placa con esquinas de boleto y el texto calado.
3. **Sombrero de paja toquilla**: el camarón con el sombrero de Montecristi, como ícono.

Reglas para cualquiera de las tres: se lee a 40 px, funciona en **una sola tinta** (para imprimir
en el cono de papel y la funda kraft) y tiene pocas formas con el mismo grosor de trazo.

### Línea secundaria

| Opción | Comentario |
| --- | --- |
| Camaronería ecuatoriana | Recomendada: dice qué es y de dónde, y es propia |
| Desde la costa | Más corta, más emocional |
| Shrimp Company | No la recomendamos: junto a un logo de camarón y una historia de pescador se parece demasiado a una cadena conocida |

## Imágenes

Hoy los productos usan **imágenes provisionales generadas por código** (`tools/fotos/`): vista
desde arriba, luz lateral cálida, sombras suaves y fondo transparente, para que el mismo recorte
funcione sobre el rojo de los banners y sobre el hueso de las tarjetas. Es el estilo de las
cadenas grandes: producto recortado sobre color sólido. No son fotos reales y no deben
presentarse como tales; están para que la tienda se vea terminada mientras llega la sesión de fotos.

Cada producto usa `apps/web/public/fotos/<id>.webp`. Para cambiar una imagen basta con reemplazar
ese archivo. Si falta o no carga, la tienda muestra la ilustración SVG. Recomendación para la sesión de fotos:

- Un solo estilo de luz (lateral, cálida, desde arriba a la izquierda) y fondo limpio para todo el menú, igual que las provisionales.
- El producto ocupa el 70 % del cuadro y se ve el crocante de cerca.
- Una foto protagonista por pantalla; el resto acompaña.

## Cómo piensa un diseñador, aplicado a Don Camarón

1. **Primero el contexto de uso.** La mayoría verá la marca en un celular, en una miniatura de app
   de delivery o impresa en un cono de papel, no en una pantalla grande. Por eso el logo se prueba
   a 40 px y en una tinta antes que en el sitio.
2. **Legible en pequeño.** Si un detalle desaparece a 40 px, sobra. Pocas formas, un solo grosor.
3. **Consistencia.** Los mismos tokens en todo: un rojo para actuar, un dorado para el precio, una
   letra para títulos. Cada excepción debilita la marca.
4. **Una protagonista.** En cada pantalla hay una sola cosa principal (la foto del cono, el precio,
   el botón de pedir). Todo lo demás baja de volumen.
5. **Quitar antes que agregar.** La versión "infantil" tenía demasiados adornos: contornos gruesos,
   radios grandes, letra redondeada. Mejorar fue sobre todo quitar.
6. **El punto ciego más común:** diseñar para uno mismo en la computadora. Pruébalo con alguien de
   una oficina en Quito, en su celular, con una mano, a la hora del almuerzo.
