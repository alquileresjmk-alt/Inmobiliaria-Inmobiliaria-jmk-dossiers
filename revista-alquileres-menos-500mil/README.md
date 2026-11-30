# Revista · Alquileres por menos de ₡500.000 — Inmobiliaria JMK®

Landing page con efecto de revista (las páginas se pasan arrastrando la esquina, deslizando en el celular o con las flechas). Usa únicamente las imágenes de **JMK-Alquileres-500mil-Publicaciones** (44 propiedades, formato 1080×1350).

## Contenido
- `index.html` — landing: portada, revista y listado con filtros por precio y buscador.
- `styles.css`, `app.js` — diseño y funcionamiento.
- `catalogo.js` / `catalogo.json` — datos de las 44 propiedades (título, precio, zona, enlace).
- `assets/flyers/` — imágenes de publicación en WebP + miniaturas.
- `assets/portada-social.jpg` — imagen para vista previa al compartir en redes/WhatsApp.
- `vendor/` — motor de páginas StPageFlip (licencia MIT), incluido localmente.
- `scripts/generar-revista.py` — regenera catálogo e imágenes desde la carpeta de Publicaciones.

## Subir a GitHub
1. Descomprimí el zip y subí la carpeta `revista-alquileres-menos-500mil` completa a la raíz del repositorio `Inmobiliaria-Inmobiliaria-jmk-dossiers`.
2. Si GitHub Pages está activo, la dirección será:
   `https://alquileresjmk-alt.github.io/Inmobiliaria-Inmobiliaria-jmk-dossiers/revista-alquileres-menos-500mil/`

Con Git desde la Mac:
```
cd Inmobiliaria-Inmobiliaria-jmk-dossiers
cp -R ~/Downloads/revista-alquileres-menos-500mil .
git add revista-alquileres-menos-500mil
git commit -m "Revista alquileres menos de 500 mil"
git push
```

## Enlaces útiles
- Abrir directamente en una propiedad: `.../revista-alquileres-menos-500mil/#propiedad-10524145`
- Abrir en una página: `.../#p10`

## Actualizar
```
python3 scripts/generar-revista.py "<carpeta JMK-Alquileres-500mil-Publicaciones>" .
```
Lee `Textos-y-enlaces.txt` y los `JMK-<número>.jpg` de esa carpeta.
