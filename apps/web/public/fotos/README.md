# Fotos de producto

Cada producto usa `fotos/<id-del-producto>.webp`. Las salsas de la casa usan `estilo-<id>.webp`.

Las imágenes actuales son **provisionales**: las genera `tools/fotos/escenas.py`, no son fotos reales.
Para cambiar una, reemplaza el archivo con el mismo nombre por tu foto (WebP o PNG con fondo
transparente, unos 800 × 800 px, vista desde arriba y luz lateral). Si quieres otro nombre, pon
`image: 'fotos/mi-foto.jpg'` en el producto en `packages/shared/src/catalog.ts`.

Si usas fotos de bancos libres (Pexels, Unsplash, WordPress Photo Directory), anota en el README
principal el autor y el enlace de cada una.
