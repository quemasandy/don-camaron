# Generador de fotos provisionales

Dibuja cada producto visto desde arriba con un mapa de alturas: cada objeto (camarón, papas,
patacón, vasito de salsa, vaso, canasta) aporta su forma, color y brillo; luego se ilumina con una
luz lateral cálida, sombras proyectadas y oclusión ambiental. Sale un WebP con fondo transparente
para que funcione igual sobre el rojo de los banners y sobre el hueso de las tarjetas.

- `motor.py`: escena, iluminación y exportación.
- `objetos.py`: los objetos de la cocina.
- `escenas.py`: la composición de cada producto. `python3 escenas.py [id ...]`.
- `hoja.py`: hoja de contacto para revisar todas sobre rojo y sobre hueso.

Son un puente hasta tener fotos reales; no las presentes como fotos del producto final.
