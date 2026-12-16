# EPHEMERIS · Spacecraft Natal Chart

Cartografía cosmológica especulativa: la interfaz se publica con GitHub Pages y la consulta de posiciones se realiza mediante un servicio independiente que accede a JPL Horizons.

## Desarrollo

Requiere Node.js 22.13 o posterior. Ejecuta `npm install`, `npm run dev` y abre http://localhost:3000/ephemeris/. Las pruebas se ejecutan con `npm test`.

`npm run build` genera una versión estática en `out/`. Para actualizar la web publicada desde la rama principal hay que copiar el contenido de `out/` a la raíz del repositorio, conservar `.nojekyll` y subir ambos archivos fuente y archivos generados.

La hora en el formulario se interpreta como UTC cuando no se indica un desfase. Para una carta local es importante indicar el desfase vigente en esa fecha. Los arquetipos son atribuciones retrospectivas; no describen influencias físicas ni predicciones.
