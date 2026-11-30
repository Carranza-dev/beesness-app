import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { rachaHoy, useStore } from '../store';
import { ORDEN, SERVICIOS } from '../data';
import { sugerencias } from '../sugerencias';
import { AppIcono, SugerenciaApp } from '../components/Comunes';
import Bee from '../components/Bee';
import Icon from '../components/Icon';

const DOCK = [['telefono', 'Teléfono'], ['mensajes', 'Mensajes'], ['camara', 'Cámara'], ['ajustes', 'Ajustes']];

function useReloj() {
  const [d, setD] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setD(new Date()), 15000); return () => clearInterval(t); }, []);
  return d;
}

// Pantalla de inicio del teléfono: cada servicio es su propia app, "by Beesness"
export default function Hogar() {
  const { estado } = useStore();
  const nav = useNavigate();
  const d = useReloj();
  const apps = ORDEN.filter((id) => estado.servicios.includes(id));
  const sug = estado.sesion && estado.lugar ? sugerencias(estado)[0] : null;
  const f = d.toLocaleDateString('es-HN', { weekday: 'long', day: 'numeric', month: 'long' });
  const fecha = f.charAt(0).toUpperCase() + f.slice(1);
  const hora = `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;

  return (
    <div className="hogar">
      <div style={{ textAlign: 'center', padding: '18px 0 6px' }}>
        <p style={{ fontSize: 17, fontWeight: 700, color: 'rgba(245,241,232,.8)' }}>{fecha}</p>
        <p style={{ font: '700 84px/1 var(--titulo)', letterSpacing: '-.02em', marginTop: 4 }}>{hora}</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '16px 22px 0' }}>
        {estado.sesion && (
          <button type="button" className="widget" onClick={() => nav('/app/colmena')}>
            <Bee size={34} color={rachaHoy(estado) ? '#F2C060' : '#6B645A'} />
            <div style={{ flex: 1, textAlign: 'left' }}>
              <b style={{ font: '800 22px var(--titulo)', color: '#F2C060' }}>{estado.racha} días</b>
              <p style={{ fontSize: 13, color: 'rgba(245,241,232,.75)' }}>{rachaHoy(estado) ? 'Racha extendida hoy' : 'Usa una app hoy para seguir tu racha'}</p>
            </div>
            <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: '.1em', color: 'rgba(245,241,232,.55)' }}>BEESNESS</span>
          </button>
        )}
        {sug && <SugerenciaApp key={sug.app} sug={sug} />}
      </div>

      <div className="hogar-apps">
        {apps.map((id) => (
          <button key={id} type="button" className="hogar-app" onClick={() => nav(`/app/${id}`, { state: { splash: true } })}>
            <AppIcono id={id} />
            <span>{SERVICIOS[id].nombre}</span>
          </button>
        ))}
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
