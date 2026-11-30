# Beesness · Ecosistema de apps

Demo visual de los negocios de Beesness: **MueveTegus**, **UBike**, **MandaTegus**, **SecureBike** y **HIVE**.
Proyecto de IS-902 Industria del Software, UNAH. Todo es visual: no usa base de datos, lo que haces en la demo se guarda solo en tu navegador.

## Qué hay

| Dirección | Qué es |
| --- | --- |
| `/` | Página para proyectar la demo: la app dentro de un iPhone 14 Pro a tamaño real y accesos rápidos. El botón Presentar deja solo el teléfono a pantalla completa (Esc para salir) |
| `/demo` | Solo el teléfono, directo para proyectar |
| `/app` | Pantalla de inicio del teléfono. MueveTegus, UBike y MandaTegus son apps separadas que comparten la cuenta HIVE |
| `/app/muevetegus`, `/app/ubike`, `/app/mandategus` | Cada app con su bienvenida, que presenta a las demás de la familia. La primera vez pide la cuenta HIVE y el lugar (buscado en el mapa); cada app pregunta a su manera cómo la usarás |
| `/app/inicio` | Panal para saltar entre tus apps y sugerencias de otras según tu uso |
| `/muevetegus`, `/ubike`, `/mandategus` | Entrada directa: la app solo con ese servicio |
| `/app/colmena` | Racha al estilo Duolingo, escudos de cera, metas, panales y canje de premios |
| `/app/gana` | Gana con Beesness: ganancias, rendimiento por llenado y aliados |
| `/panel` | Consola HIVE para organizaciones (PC): miembros, SecureBike, movilidad, envíos, colmena grupal |
| `/envio/:codigo` | Seguimiento de un envío de MandaTegus para el cliente |

## Correr en tu computadora

```bash
npm install
npm run dev
```

## Desplegar en Vercel

Importa el repositorio en Vercel. Detecta Vite solo (build `npm run build`, salida `dist`). `vercel.json` ya redirige todas las rutas a la app.

## Datos

- Cada vez que se abre la demo empieza de cero, como la primera vez. Dentro del teléfono de la página de presentación se conserva lo hecho mientras cambias de app.
- Coordenadas de Ciudad Universitaria tomadas del mapa de fucain-web. El portón, el edificio B2 y las rutas son aproximados y se editan en `src/data.js`.
- El mapa usa el estilo de fucain-web con datos de OpenStreetMap servidos por OpenFreeMap, recoloreado a la paleta de Beesness.
- Marcas aliadas (Puma, Texaco, Uno) con fines ilustrativos, sin acuerdos firmados. Nombres, cifras y cuentas son de ejemplo.
- Iconos: Phosphor Icons (MIT). Abeja: referencia del equipo, vectorizada.

Beesness · Cada recurso cuenta
