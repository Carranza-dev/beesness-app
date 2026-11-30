import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { APP_ROLES, ORDEN, PRESENTACION, SERVICIOS } from '../data';
import BuscarLugar from '../components/BuscarLugar';
import { AppIcono, useDescarga } from '../components/Comunes';
import Icon from '../components/Icon';

// Botón para salir de la app a la pantalla de inicio del teléfono
export function BotonSalir({ a = '/app', etiqueta = 'Salir a la pantalla de inicio' }) {
  const nav = useNavigate();
  return (
    <button type="button" className="btn-icono" aria-label={etiqueta} onClick={() => nav(a)} style={{ alignSelf: 'flex-start', flex: 'none' }}>
      <Icon name="back" size={20} weight="bold" />
    </button>
  );
}

// Primera vez en la cuenta HIVE: dónde estudias o trabajas (se usa en todas las apps)
export default function Cuenta() {
  const { dispatch } = useStore();
  return (
    <div className="pantalla" style={{ padding: '18px 22px 28px', gap: 16 }}>
      <BotonSalir />
      <div className="aparecer">
        <h1 style={{ fontSize: 30, lineHeight: 1.1 }}>¿Dónde estudias o trabajas?</h1>
        <p className="muted" style={{ lineHeight: 1.45, marginTop: 8 }}>Búscalo en el mapa. Lo usamos en todas las apps de Beesness para mostrarte lo que va hacia allá.</p>
      </div>
      <BuscarLugar placeholder="Universidad, empresa u oficina" textoConfirmar="Es aquí" onElegir={(l) => dispatch({ type: 'cuenta', lugar: l })} />
    </div>
  );
}

// Cada app pregunta a su manera cómo la vas a usar
export function RolApp({ app }) {
  const { dispatch } = useStore();
  const cfg = APP_ROLES[app];
  const sv = SERVICIOS[app];
  const [rol, setRol] = useState(null);
  return (
    <div className="pantalla" style={{ padding: '18px 22px 28px', gap: 18 }}>
      <BotonSalir />
      <div className="aparecer fila" style={{ gap: 14 }}>
        <AppIcono id={app} tam={48} />
        <h1 style={{ fontSize: 27, lineHeight: 1.12, flex: 1 }}>{cfg.pregunta}</h1>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {['usuario', 'socio'].map((id) => {
          const r = cfg[id];
          const on = rol === id;
          return (
            <button key={id} type="button" className="item aparecer" aria-pressed={on} onClick={() => setRol(id)}
              style={{ padding: 18, alignItems: 'flex-start', border: `2px solid ${on ? sv.color : '#2F2B26'}`, background: on ? '#1E1C19' : '#161513' }}>
              <div className="hex" style={{ width: 54, height: 62, flex: 'none', background: on ? sv.color : '#3A352F', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={r.icono} size={28} color={on ? sv.tinta : '#B3AA9B'} weight="bold" />
              </div>
              <div style={{ flex: 1 }}>
                <b style={{ fontSize: 19 }}>{r.nombre}</b>
                <p style={{ fontWeight: 700, color: sv.claro, fontSize: 14, marginTop: 2 }}>{r.frase}</p>
                <small style={{ display: 'block', marginTop: 6, lineHeight: 1.4 }}>{r.detalle}</small>
              </div>
            </button>
          );
        })}
      </div>
      <p className="muted" style={{ fontSize: 13 }}>Puedes cambiarlo cuando quieras en tu perfil.</p>
      <button type="button" className="btn" style={{ marginTop: 'auto', background: sv.color, color: sv.tinta }} disabled={!rol} onClick={() => dispatch({ type: 'rolApp', svc: app, rol })}>Continuar</button>
    </div>
  );
}

// Tarjeta de una app hermana con su botón de descarga
function AppFamilia({ id }) {
  const nav = useNavigate();
  const sv = SERVICIOS[id];
  const { p, instalada, iniciar } = useDescarga(id);
  return (
    <div className="familia-app" style={{ background: `linear-gradient(160deg, ${sv.color}33, #1E1C19 70%)`, borderColor: `${sv.color}66` }}>
      <AppIcono id={id} tam={50} progreso={p} />
      <b>{sv.nombre}</b>
      <small>{PRESENTACION[id].titulo}</small>
      <button type="button" className="btn-obtener" disabled={p !== null} onClick={instalada ? () => nav(`/app/${id}`, { state: { splash: true } }) : iniciar}
        style={{ marginTop: 'auto', alignSelf: 'stretch', background: instalada ? 'transparent' : '#F5F1E8', color: instalada ? sv.claro : '#121212', border: instalada ? `1.5px solid ${sv.color}` : 0 }}>
        {instalada ? 'Abrir' : p !== null ? 'Descargando…' : 'Descargar'}
      </button>
    </div>
  );
}

// Bienvenida en una sola pantalla: la app y, debajo, sus apps hermanas de la familia Beesness
export function Bienvenida({ app }) {
  const { dispatch } = useStore();
  const sv = SERVICIOS[app];
  const pres = PRESENTACION[app];
  const otras = ORDEN.filter((x) => x !== app);
  return (
    <div className="pantalla bienvenida" style={{ padding: '18px 22px 26px', gap: 0, background: `radial-gradient(ellipse 110% 60% at 50% 0%, ${sv.color}66, transparent 62%), #121212` }}>
      <BotonSalir />
      <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 10, marginTop: 4 }}>
        <div className="brilla" style={{ borderRadius: 28 }}><AppIcono id={app} tam={92} /></div>
        <p className="etiqueta" style={{ color: sv.claro, marginTop: 6 }}>Bienvenido a {sv.nombre}</p>
        <h1 style={{ fontSize: 28, lineHeight: 1.12, maxWidth: 320 }}>{pres.titulo}</h1>
        <div className="bien-puntos">
          {pres.puntos.map((pt) => (
            <p key={pt}><span className="hex" style={{ background: sv.color }}><Icon name="checkSolo" size={12} color={sv.tinta} weight="bold" /></span>{pt}</p>
          ))}
        </div>
      </div>

      <div className="familia aparecer" style={{ animationDelay: '.15s' }}>
        <p className="etiqueta" style={{ textAlign: 'center' }}>También de la familia Beesness</p>
        <div className="familia-apps">
          {otras.map((id) => <AppFamilia key={id} id={id} />)}
        </div>
        <div className="fila" style={{ gap: 10, justifyContent: 'center', marginTop: 2 }}>
          <svg width="18" height="20" viewBox="0 0 64 74" aria-hidden="true"><polygon points="32,2 62,19 62,55 32,72 2,55 2,19" fill="#F2C060" /><polygon points="32,18 47,26.5 47,47.5 32,56 17,47.5 17,26.5" fill="#121212" /></svg>
          <p className="muted" style={{ fontSize: 13 }}>Una sola cuenta HIVE y la misma racha en todas</p>
        </div>
      </div>

      <div className="fila" style={{ marginTop: 'auto', gap: 10 }}>
        <button type="button" className="btn btn-linea" style={{ color: '#B3AA9B' }} onClick={() => dispatch({ type: 'bienvenida', svc: app })}>Omitir</button>
        <button type="button" className="btn" style={{ flex: 1, background: sv.color, color: sv.tinta }} onClick={() => dispatch({ type: 'bienvenida', svc: app })}>Empezar</button>
      </div>
    </div>
  );
}
