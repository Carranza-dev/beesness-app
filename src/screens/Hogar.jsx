import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { ORDEN, SERVICIOS } from '../data';
import { AppIcono, useDescarga } from '../components/Comunes';
import Icon from '../components/Icon';

const DOCK = [['telefono', 'Teléfono'], ['mensajes', 'Mensajes'], ['camara', 'Cámara'], ['ajustes', 'Ajustes']];

function useReloj() {
  const [d, setD] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setD(new Date()), 15000); return () => clearInterval(t); }, []);
  return d;
}

// Ícono en la pantalla de inicio: las apps que aún no tienes salen tenues, con opción de descargarlas
function IconoHogar({ id }) {
  const nav = useNavigate();
  const { p, instalada, iniciar } = useDescarga(id);
  return (
    <button type="button" className={'hogar-app' + (instalada ? '' : ' no-instalada')} onClick={() => (instalada ? nav(`/app/${id}`, { state: { splash: true } }) : iniciar())}
      aria-label={instalada ? `Abrir ${SERVICIOS[id].nombre}` : `Descargar ${SERVICIOS[id].nombre}`}>
      <span style={{ position: 'relative' }}>
        <AppIcono id={id} progreso={p} />
        {!instalada && p === null && <span className="nube"><Icon name="download" size={14} color="#121212" weight="bold" /></span>}
      </span>
      <span>{instalada ? SERVICIOS[id].nombre : p !== null ? 'Descargando' : 'Descargar'}</span>
    </button>
  );
}

// Pantalla de inicio del teléfono: cada servicio es su propia app, "by Beesness"
export default function Hogar() {
  const { estado } = useStore();
  const nav = useNavigate();
  const d = useReloj();
  const f = d.toLocaleDateString('es-HN', { weekday: 'long', day: 'numeric', month: 'long' });
  const fecha = f.charAt(0).toUpperCase() + f.slice(1);
  const hora = `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;

  return (
    <div className="hogar">
      <div style={{ textAlign: 'center', padding: '18px 0 6px' }}>
        <p style={{ fontSize: 17, fontWeight: 700, color: 'rgba(245,241,232,.8)' }}>{fecha}</p>
        <p style={{ font: '700 84px/1 var(--titulo)', letterSpacing: '-.02em', marginTop: 4 }}>{hora}</p>
      </div>

      <div className="hogar-apps">
        {ORDEN.map((id) => <IconoHogar key={id} id={id} />)}
      </div>

      <div className="hogar-dock">
        {DOCK.map(([ic, n]) => (
          <span key={ic} className="app-icono" title={n} style={{ width: 58, height: 58, borderRadius: 14, background: '#3A352F' }}>
            <Icon name={ic} size={28} color="#D8D0C2" weight="fill" />
          </span>
        ))}
      </div>
    </div>
  );
}

// Al abrir una app desde la pantalla de inicio: su pantalla de bienvenida un instante
export function Splash({ app }) {
  const sv = SERVICIOS[app];
  return (
    <div className="splash" style={{ background: `radial-gradient(circle at 50% 42%, ${sv.color}, #121212 78%)` }}>
      <div className="pop"><AppIcono id={app} tam={96} /></div>
      <h1 style={{ fontSize: 30, marginTop: 18, color: '#F5F1E8' }}>{sv.nombre}</h1>
      <p style={{ position: 'absolute', bottom: 46, fontSize: 12, fontWeight: 800, letterSpacing: '.16em', color: 'rgba(245,241,232,.7)' }}>BY BEESNESS</p>
    </div>
  );
}
