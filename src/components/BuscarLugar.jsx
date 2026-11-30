import { useMemo, useState } from 'react';
import { LUGARES } from '../data';
import Mapa from './Mapa';
import { PinPunto } from './Comunes';
import Icon from './Icon';

const normal = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const ICONO = { Universidad: 'student', Oficinas: 'briefcase', 'Centro comercial': 'store', Hospital: 'plus', Estadio: 'ticket', Colonia: 'home' };

/**
 * Buscador de lugares como el de Uber: escribes, eliges un resultado y lo confirmas en el mapa.
 * onElegir(lugar) recibe { id, nombre, corto, direccion, tipo, lngLat, aliadoUBike }
 */
export default function BuscarLugar({ placeholder = 'Buscar un lugar', sugeridos = ['unah', 'unitec', 'metropolis', 'multiplaza'], color = '#F2C060', textoConfirmar = 'Confirmar', onElegir, autoFocus = false }) {
  const [q, setQ] = useState('');
  const [elegido, setElegido] = useState(null);
  const resultados = useMemo(() => {
    const t = normal(q.trim());
    if (!t) return LUGARES.filter((l) => sugeridos.includes(l.id));
    return LUGARES.filter((l) => normal(`${l.nombre} ${l.corto} ${l.direccion} ${l.tipo}`).includes(t)).slice(0, 6);
  }, [q, sugeridos]);
  const marcadores = useMemo(() => (elegido ? [{ id: elegido.id, lngLat: elegido.lngLat, nodo: <PinPunto color={color} />, etiqueta: elegido.nombre }] : []), [elegido, color]);

  if (elegido) return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ borderRadius: 18, overflow: 'hidden', border: '1px solid #2F2B26' }}>
        <Mapa key={elegido.id} centro={elegido.lngLat} zoom={15.2} marcadores={marcadores} altura={170} />
      </div>
      <div className="fila" style={{ gap: 12 }}>
        <div className="hex" style={{ width: 40, height: 46, flex: 'none', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={ICONO[elegido.tipo] || 'pin'} size={20} color="#121212" weight="bold" /></div>
        <div style={{ flex: 1 }}><b style={{ display: 'block' }}>{elegido.nombre}</b><small className="muted">{elegido.direccion}</small></div>
      </div>
      <div className="fila" style={{ gap: 10 }}>
        <button type="button" className="btn btn-linea" style={{ color: '#B3AA9B' }} onClick={() => setElegido(null)}>Cambiar</button>
        <button type="button" className="btn" style={{ flex: 1, background: color, color: '#121212' }} onClick={() => onElegir(elegido)}>{textoConfirmar}</button>
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <label className="buscador">
        <Icon name="search" size={20} color="#B3AA9B" weight="bold" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={placeholder} autoFocus={autoFocus} />
        {q && <button type="button" onClick={() => setQ('')} aria-label="Borrar" style={{ background: 'none', border: 0, color: '#8F877A', padding: 0 }}><Icon name="x" size={18} /></button>}
      </label>
      <p className="etiqueta" style={{ marginTop: 4 }}>{q.trim() ? 'Resultados' : 'Sugeridos'}</p>
      {resultados.map((l) => (
        <button key={l.id} type="button" className="resultado" onClick={() => setElegido(l)}>
          <span className="resultado-icono"><Icon name={ICONO[l.tipo] || 'pin'} size={18} color="#F5F1E8" /></span>
          <span style={{ flex: 1, minWidth: 0 }}><b>{l.nombre}</b><small>{l.direccion} · {l.tipo}</small></span>
        </button>
      ))}
      {q.trim() && !resultados.length && <p className="muted" style={{ fontSize: 14, padding: '6px 2px' }}>No encontramos “{q}”. En la app real la búsqueda usa el mapa completo de Tegucigalpa.</p>}
    </div>
  );
}
