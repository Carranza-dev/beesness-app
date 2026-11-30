import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { APP_ROLES, ORDEN, PRESENTACION, SERVICIOS } from '../data';
import BuscarLugar from '../components/BuscarLugar';
import { AppIcono } from '../components/Comunes';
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

// Bienvenida: la app y, una por una, las otras apps de la familia Beesness
export function Bienvenida({ app }) {
  const { dispatch } = useStore();
  const otras = ORDEN.filter((x) => x !== app);
  const pasos = [{ tipo: 'app', id: app }, ...otras.map((id) => ({ tipo: 'familia', id })), { tipo: 'hive' }];
  const [i, setI] = useState(0);
  const paso = pasos[i];
  const ultimo = i === pasos.length - 1;
  const terminar = () => dispatch({ type: 'bienvenida', svc: app });
  const sv = paso.id ? SERVICIOS[paso.id] : null;
  const pres = paso.id ? PRESENTACION[paso.id] : null;

  return (
    <div className="pantalla" style={{ padding: '18px 24px 28px', gap: 0, background: sv ? `radial-gradient(ellipse 90% 55% at 50% 22%, ${sv.color}55, #121212 70%)` : 'radial-gradient(ellipse 90% 55% at 50% 22%, #F2C06044, #121212 70%)' }}>
      <div className="fila" style={{ justifyContent: 'space-between' }}>
        <BotonSalir />
        {!ultimo && <button type="button" onClick={terminar} style={{ background: 'none', border: 0, color: '#B3AA9B', font: '800 15px var(--texto)' }}>Saltar</button>}
      </div>

      <div key={i} className="aparecer" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: 14 }}>
        {paso.tipo === 'hive' ? (
          <>
            <div className="fila" style={{ gap: 10 }}>{ORDEN.map((id) => <AppIcono key={id} id={id} tam={64} />)}</div>
            <p className="etiqueta" style={{ color: '#F2C060', marginTop: 10 }}>Una sola cuenta</p>
            <h1 style={{ fontSize: 28, lineHeight: 1.15 }}>Entras una vez con HIVE y ya estás en todas</h1>
            <p className="muted" style={{ lineHeight: 1.5, maxWidth: 300 }}>Tu verificación, tus pagos y tu racha te siguen de una app a otra.</p>
          </>
        ) : (
          <>
            <p className="etiqueta" style={{ color: sv.claro }}>{paso.tipo === 'app' ? 'Bienvenido a' : 'También de la familia Beesness'}</p>
            <div className="brilla" style={{ borderRadius: 30 }}><AppIcono id={paso.id} tam={104} /></div>
            <h1 style={{ fontSize: 32 }}>{sv.nombre}</h1>
            <p style={{ font: '700 19px/1.3 var(--titulo)', maxWidth: 300 }}>{pres.titulo}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6, alignItems: 'flex-start' }}>
              {pres.puntos.map((pt) => <p key={pt} className="fila" style={{ gap: 8, fontSize: 15, color: '#D8D0C2' }}><Icon name="checkSolo" size={16} color={sv.claro} weight="bold" /> {pt}</p>)}
            </div>
          </>
        )}
      </div>

      <div className="puntos" aria-label={`Paso ${i + 1} de ${pasos.length}`}>
        {pasos.map((_, k) => <span key={k} className={k === i ? 'on' : ''} />)}
      </div>
      <div className="fila" style={{ gap: 10, marginTop: 16 }}>
        {i > 0 && <button type="button" className="btn btn-linea" style={{ color: '#B3AA9B' }} onClick={() => setI(i - 1)}>Atrás</button>}
        <button type="button" className="btn btn-dorado" style={{ flex: 1 }} onClick={() => (ultimo ? terminar() : setI(i + 1))}>{ultimo ? 'Empezar' : 'Siguiente'}</button>
      </div>
    </div>
  );
}
