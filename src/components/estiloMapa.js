// Estilo vectorial tomado del mapa guía de fucain-web (Desktop/VOAE/fucain-web/src/componentes/mapa/estiloMapa.js),
// con los mismos datos de OpenStreetMap servidos por OpenFreeMap, recoloreado a la paleta oscura de Beesness.

const ancho = (z14, z20, base = 1.55) => ['interpolate', ['exponential', base], ['zoom'], 14, z14, 20, z20];

const NO_VIAS = ['rail', 'transit', 'aerialway', 'ferry', 'ski', 'busway', 'bus_guideway'];
const esVia = ['!', ['in', ['get', 'class'], ['literal', NO_VIAS]]];
const esSendero = ['in', ['get', 'class'], ['literal', ['path', 'track']]];
const esPrincipal = ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary', 'secondary']]];

export const estiloMapa = {
  version: 8,
  sources: { ofm: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } },
  layers: [
    { id: 'fondo', type: 'background', paint: { 'background-color': '#171614' } },
    {
      id: 'terreno-universitario', type: 'fill', source: 'ofm', 'source-layer': 'landuse',
      filter: ['in', ['get', 'class'], ['literal', ['university', 'school', 'college']]],
      paint: { 'fill-color': '#1D1B18' },
    },
    {
      id: 'verde-landcover', type: 'fill', source: 'ofm', 'source-layer': 'landcover',
      filter: ['in', ['get', 'class'], ['literal', ['grass', 'wood']]],
      paint: { 'fill-color': '#1B241C' },
    },
    { id: 'verde-parques', type: 'fill', source: 'ofm', 'source-layer': 'park', paint: { 'fill-color': '#1B241C' } },
    { id: 'agua', type: 'fill', source: 'ofm', 'source-layer': 'water', paint: { 'fill-color': '#132430' } },
    { id: 'rios', type: 'line', source: 'ofm', 'source-layer': 'waterway', paint: { 'line-color': '#1C3443', 'line-width': ancho(1, 5) } },
    {
      id: 'senderos', type: 'line', source: 'ofm', 'source-layer': 'transportation',
      filter: ['all', ['==', ['geometry-type'], 'LineString'], esSendero],
      layout: { 'line-cap': 'butt', 'line-join': 'round' },
      paint: { 'line-color': '#3A352F', 'line-width': ancho(0.8, 3), 'line-dasharray': [2, 2] },
    },
    {
      id: 'calles-borde', type: 'line', source: 'ofm', 'source-layer': 'transportation',
      filter: ['all', ['==', ['geometry-type'], 'LineString'], esVia, ['!', esSendero]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#24211D', 'line-width': ancho(2.4, 26) },
    },
    {
      id: 'calles-relleno', type: 'line', source: 'ofm', 'source-layer': 'transportation',
      filter: ['all', ['==', ['geometry-type'], 'LineString'], esVia, ['!', esSendero], ['!', esPrincipal]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#2E2A25', 'line-width': ancho(1.4, 22) },
    },
    {
      id: 'calles-principales', type: 'line', source: 'ofm', 'source-layer': 'transportation',
      filter: ['all', ['==', ['geometry-type'], 'LineString'], esVia, esPrincipal],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#4A3F2A', 'line-width': ancho(1.8, 24) },
    },
    {
      id: 'edificios', type: 'fill', source: 'ofm', 'source-layer': 'building', minzoom: 14,
      paint: { 'fill-color': '#2A2622', 'fill-outline-color': '#3A352F' },
    },
  ],
};
