# EPHEMERIS · Spacecraft Natal Chart

Cartografía cosmológica especulativa que combina cuerpos celestes y máquinas aeroespaciales. Las posiciones aparentes se consultan en JPL Horizons; los arquetipos y correspondencias son atribuciones simbólicas retrospectivas, no predicciones.

## Ejecutar

Requiere Node.js 22.13 o posterior y conexión a Internet.

```sh
npm install
npm run dev
```

Abrir http://localhost:3000. Las pruebas se ejecutan con `npm test`.

## Despliegue

La aplicación necesita alojamiento Next.js con funciones de servidor y acceso a la API pública de JPL Horizons. Para desplegar en Vercel, importa este repositorio, conserva la configuración de Next.js y ejecuta `npm run build`; no requiere variables de entorno. GitHub Pages por sí solo no ejecuta `/api/ephemeris`.

El formulario interpreta un desfase UTC vacío como UTC+00:00; para un cálculo local debe indicarse el desfase vigente en la fecha.
