import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import { createRoot } from 'react-dom/client';
import 'maplibre-gl/dist/maplibre-gl.css';
import { estiloMapa } from './estiloMapa';
import { LIMITES } from '../data';

// Punto sobre la ruta según el avance (0 a 1)
function puntoEn(coords, t) {
  if (!coords?.length) return null;
  if (t <= 0) return coords[0];
  const seg = [];
  let total = 0;
  for (let i = 1; i < coords.length; i++) {
    const d = Math.hypot(coords[i][0] - coords[i - 1][0], coords[i][1] - coords[i - 1][1]);
    seg.push(d);
    total += d;
  }
  let falta = Math.min(t, 1) * total;
  for (let i = 0; i < seg.length; i++) {
    if (falta <= seg[i]) {
      const f = seg[i] ? falta / seg[i] : 0;
      return [coords[i][0] + (coords[i + 1][0] - coords[i][0]) * f, coords[i][1] + (coords[i + 1][1] - coords[i][1]) * f];
    }
    falta -= seg[i];
  }
  return coords[coords.length - 1];
}

function recorrido(coords, t) {
  if (!coords?.length) return [];
  const out = [coords[0]];
  const p = puntoEn(coords, t);
  let total = 0;
  const seg = [];
  for (let i = 1; i < coords.length; i++) { const d = Math.hypot(coords[i][0] - coords[i - 1][0], coords[i][1] - coords[i - 1][1]); seg.push(d); total += d; }
  let falta = Math.min(t, 1) * total;
  for (let i = 0; i < seg.length && falta > seg[i]; i++) { out.push(coords[i + 1]); falta -= seg[i]; }
  out.push(p);
  return out;
}

/**
 * marcadores: [{ id, lngLat, nodo | html, onClick }]
 * ruta: [[lng, lat], ...] · progreso: 0..1 · movil: { clave, nodo } (marcador que avanza)
 * colorRuta: color del tramo recorrido
 */
export default function Mapa({ centro, zoom = 16, marcadores = [], ruta, progreso = 0, movil, colorRuta = '#F2C060', encuadre, altura = 360, interactivo = true, rutas = null }) {
  const caja = useRef(null);
  const mapa = useRef(null);
  const listo = useRef(false);
  const capas = useRef({ marcadores: [], movil: null });

  useEffect(() => {
    const m = new maplibregl.Map({
      container: caja.current,
      style: estiloMapa,
      center: centro,
      zoom,
      minZoom: 12,
      maxZoom: 19.5,
      maxBounds: [[LIMITES[0][0] - 0.03, LIMITES[0][1] - 0.03], [LIMITES[1][0] + 0.03, LIMITES[1][1] + 0.03]],
      pitch: 0,
      dragRotate: false,
      attributionControl: false,
      interactive: interactivo,
    });
    m.touchZoomRotate.disableRotation();
    m.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: '© OpenStreetMap · OpenFreeMap' }), 'bottom-right');
    m.on('load', () => {
      m.addSource('ruta', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      m.addLayer({ id: 'ruta', type: 'line', source: 'ruta', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#F5F1E8', 'line-opacity': 0.35, 'line-width': 3, 'line-dasharray': [1.5, 2] } });
      m.addSource('varias', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      m.addLayer({ id: 'varias-borde', type: 'line', source: 'varias', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#121212', 'line-width': 8, 'line-opacity': 0.6 } });
      m.addLayer({ id: 'varias', type: 'line', source: 'varias', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': ['get', 'ancho'], 'line-opacity': ['get', 'opacidad'] } });
      m.addSource('hecho', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      m.addLayer({ id: 'hecho', type: 'line', source: 'hecho', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': colorRuta, 'line-width': 5 } });
      listo.current = true;
      m.fire('beesness:listo');
    });
    mapa.current = m;
    return () => { m.remove(); mapa.current = null; listo.current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Encuadre
  useEffect(() => {
    const m = mapa.current;
    if (!m || !encuadre?.length) return;
    const b = encuadre.reduce((bb, c) => bb.extend(c), new maplibregl.LngLatBounds(encuadre[0], encuadre[0]));
    m.fitBounds(b, { padding: { top: 70, bottom: 60, left: 50, right: 50 }, duration: 900, maxZoom: 17.2 });
  }, [JSON.stringify(encuadre)]);

  // Marcadores fijos
  useEffect(() => {
    const m = mapa.current;
    if (!m) return;
    capas.current.marcadores.forEach((mk) => mk.remove());
    capas.current.marcadores = marcadores.map((d) => {
      const el = document.createElement('div');
      if (d.nodo) createRoot(el).render(d.nodo); else el.innerHTML = d.html || '';
      if (d.onClick) { el.style.cursor = 'pointer'; el.addEventListener('click', d.onClick); }
      if (d.etiqueta) el.setAttribute('aria-label', d.etiqueta);
      return new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat(d.lngLat).addTo(m);
    });
  }, [marcadores]);

  // Ruta y marcador en movimiento
  useEffect(() => {
    const m = mapa.current;
    if (!m) return;
    // El marcador que avanza no depende de que carguen las teselas
    if (movil && ruta) {
      const p = puntoEn(ruta, progreso);
      if (capas.current.movil && capas.current.movilClave !== movil.clave) { capas.current.movil.remove(); capas.current.movil = null; }
      if (!capas.current.movil) {
        capas.current.movilClave = movil.clave;
        const el = document.createElement('div');
        if (movil.nodo) createRoot(el).render(movil.nodo); else el.innerHTML = movil.html || '';
        capas.current.movil = new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat(p).addTo(m);
      } else capas.current.movil.setLngLat(p);
    } else if (capas.current.movil) { capas.current.movil.remove(); capas.current.movil = null; }
    const pintar = () => {
      const fc = (c) => ({ type: 'FeatureCollection', features: c && c.length > 1 ? [{ type: 'Feature', geometry: { type: 'LineString', coordinates: c }, properties: {} }] : [] });
      m.getSource('ruta')?.setData(fc(ruta));
      m.getSource('hecho')?.setData(fc(ruta ? recorrido(ruta, progreso) : null));
      if (m.getLayer('hecho')) m.setPaintProperty('hecho', 'line-color', colorRuta);
    };
    if (listo.current) pintar();
    else m.once('beesness:listo', pintar);
  }, [ruta, progreso, movil?.clave, colorRuta]);

  // Varias rutas a la vez (por ejemplo, las de cada conductor)
  useEffect(() => {
    const m = mapa.current;
    if (!m) return;
    const pintar = () => m.getSource('varias')?.setData({
      type: 'FeatureCollection',
      features: (rutas || []).map((r) => ({ type: 'Feature', geometry: { type: 'LineString', coordinates: r.coords }, properties: { color: r.color, ancho: r.activa ? 6 : 4, opacidad: r.activa ? 1 : 0.55 } })),
    });
    if (listo.current) pintar();
    else m.once('beesness:listo', pintar);
  }, [JSON.stringify(rutas)]);

  return <div ref={caja} className="mapa" style={{ height: altura }} role="region" aria-label="Mapa" />;
}

export { puntoEn };
