import { useEffect, useState } from 'react';

// iPhone 14 Pro a escala real en puntos CSS.
// Pantalla 393 × 852 pt (2556 × 1179 px a 3x), cuerpo 71.5 × 147.5 mm ≈ 431 × 890 pt.
// Isla dinámica 126 × 37 pt a 11 pt del borde, barra de estado de 54 pt, indicador de inicio 134 × 5 pt.
export const IPHONE = { ancho: 431, alto: 890, pantallaAncho: 393, pantallaAlto: 852, radio: 55, barraEstado: 54 };
const MARCO = (IPHONE.ancho - IPHONE.pantallaAncho) / 2; // 19 pt

function useHora() {
  const fmt = () => {
    const d = new Date();
    return `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;
  };
  const [hora, setHora] = useState(fmt);
  useEffect(() => {
    const t = setInterval(() => setHora(fmt()), 15000);
    return () => clearInterval(t);
  }, []);
  return hora;
}

// Escala solo hacia abajo cuando la ventana no alcanza; a 1080p o más se ve a tamaño real.
function useEscala(margen) {
  const calc = () => Math.min(1, (window.innerHeight - margen) / IPHONE.alto, (window.innerWidth - 32) / IPHONE.ancho);
  const [s, setS] = useState(calc);
  useEffect(() => {
    const f = () => setS(calc());
    f();
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [margen]);
  return s;
}

function BarraEstado() {
  const hora = useHora();
  return (
    <div className="ip-estado" aria-hidden="true">
      <span className="ip-hora">{hora}</span>
      <span className="ip-iconos">
        <svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
        <svg width="16" height="12" viewBox="0 0 16 12"><path d="M8 2.3c2.3 0 4.4.9 6 2.4l1.2-1.3A10.4 10.4 0 0 0 8 .5 10.4 10.4 0 0 0 .8 3.4L2 4.7a8.6 8.6 0 0 1 6-2.4Zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.3-1.3A6.6 6.6 0 0 0 8 4.1c-1.8 0-3.4.7-4.7 1.8l1.3 1.3C5.5 6.4 6.7 5.9 8 5.9Zm0 3.5c-.6 0-1.1.2-1.5.6L8 11.5 9.5 10c-.4-.4-.9-.6-1.5-.6Z" /></svg>
        <span className="ip-bateria"><span style={{ width: '78%' }} /></span>
      </span>
    </div>
  );
}

/** Marco de iPhone 14 Pro. `margen` es el espacio vertical que se deja libre al escalar. */
export default function Telefono({ children, margen = 48, className = '', onInicio }) {
  const s = useEscala(margen);
  return (
    <div className={`ip-caja ${className}`} style={{ width: IPHONE.ancho * s, height: IPHONE.alto * s }}>
      <div className="ip" style={{ width: IPHONE.ancho, height: IPHONE.alto, transform: `scale(${s})` }}>
        <span className="ip-boton" style={{ left: -3, top: 172, height: 32 }} />
        <span className="ip-boton" style={{ left: -3, top: 236, height: 64 }} />
        <span className="ip-boton" style={{ left: -3, top: 314, height: 64 }} />
        <span className="ip-boton" style={{ right: -3, top: 268, height: 102 }} />
        <div className="ip-pantalla" style={{ inset: MARCO, borderRadius: IPHONE.radio }}>
          <BarraEstado />
          <div className="ip-contenido">{children}</div>
          <span className="ip-isla" aria-hidden="true" />
          {onInicio
            ? <button type="button" className="ip-inicio ip-inicio-btn" onClick={onInicio} aria-label="Ir a la pantalla de inicio del teléfono" />
            : <span className="ip-inicio" aria-hidden="true" />}
        </div>
      </div>
    </div>
  );
}
