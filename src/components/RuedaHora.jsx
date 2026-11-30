import { useEffect, useRef } from 'react';

const ALTO = 40; // alto de cada opción
const VISIBLES = 5;

// Una columna que gira como las ruedas de la alarma del iPhone
function Columna({ opciones, valor, onCambio, ancho, etiqueta }) {
  const caja = useRef(null);
  const espera = useRef(0);
  const idx = Math.max(0, opciones.findIndex((o) => o.v === valor));
  useEffect(() => {
    const el = caja.current;
    if (el && Math.round(el.scrollTop / ALTO) !== idx) el.scrollTop = idx * ALTO;
  }, [idx]);
  const alMover = () => {
    clearTimeout(espera.current);
    espera.current = setTimeout(() => {
      const i = Math.min(opciones.length - 1, Math.max(0, Math.round(caja.current.scrollTop / ALTO)));
      if (opciones[i].v !== valor) onCambio(opciones[i].v);
    }, 90);
  };
  return (
    <div ref={caja} className="rueda-col" style={{ width: ancho }} onScroll={alMover} role="listbox" aria-label={etiqueta}>
      {opciones.map((o, i) => (
        <div key={o.v} role="option" aria-selected={i === idx} className={'rueda-item' + (i === idx ? ' on' : '')}
          onClick={() => caja.current.scrollTo({ top: i * ALTO, behavior: 'smooth' })}>{o.t}</div>
      ))}
    </div>
  );
}

const HORAS = Array.from({ length: 12 }, (_, i) => ({ v: i + 1, t: String(i + 1) }));
const MINUTOS = Array.from({ length: 12 }, (_, i) => ({ v: i * 5, t: String(i * 5).padStart(2, '0') }));
const AMPM = [{ v: 'a', t: 'a. m.' }, { v: 'p', t: 'p. m.' }];

/** Selector de hora tipo alarma de iPhone. valor y onCambio usan "HH:MM" en 24 horas. */
export default function RuedaHora({ valor = '07:00', onCambio }) {
  const [hh, mm] = valor.split(':').map(Number);
  const h12 = hh % 12 || 12;
  const m5 = Math.round(mm / 5) * 5 % 60;
  const ap = hh < 12 ? 'a' : 'p';
  const armar = (h, m, a) => {
    const h24 = (h % 12) + (a === 'p' ? 12 : 0);
    onCambio(`${String(h24).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
  };
  return (
    <div className="rueda" style={{ height: ALTO * VISIBLES }}>
      <div className="rueda-banda" style={{ top: ALTO * 2, height: ALTO }} />
      <Columna etiqueta="Hora" opciones={HORAS} valor={h12} onCambio={(h) => armar(h, m5, ap)} ancho={64} />
      <span className="rueda-dos">:</span>
      <Columna etiqueta="Minutos" opciones={MINUTOS} valor={m5} onCambio={(m) => armar(h12, m, ap)} ancho={64} />
      <Columna etiqueta="a. m. o p. m." opciones={AMPM} valor={ap} onCambio={(a) => armar(h12, m5, a)} ancho={74} />
    </div>
  );
}
