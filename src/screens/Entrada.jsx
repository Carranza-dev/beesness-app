import { useState } from 'react';
import { useStore } from '../store';
import { SERVICIOS } from '../data';
import { BotonSalir } from './Cuenta';
import { Avatar, LogoServicio } from '../components/Comunes';
import Icon from '../components/Icon';

const LogoHive = ({ tam = 22 }) => (
  <svg width={tam} height={tam * 1.14} viewBox="0 0 64 74" aria-hidden="true"><polygon points="32,2 62,19 62,55 32,72 2,55 2,19" fill="#121212" /><polygon points="32,18 47,26.5 47,47.5 32,56 17,47.5 17,26.5" fill="#F2C060" /></svg>
);

function Marca({ app }) {
  const sv = SERVICIOS[app];
  return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
      <LogoServicio id={app} tam={84} />
      <h1 style={{ fontSize: 32 }}>{sv.nombre}</h1>
      <p className="muted" style={{ fontSize: 16 }}>{sv.lema}</p>
      <p style={{ fontSize: 12, fontWeight: 800, letterSpacing: '.14em', color: '#8F877A' }}>BY BEESNESS</p>
    </div>
  );
}

// Primera vez en cualquier app: crear la cuenta HIVE (simulado)
export default function Entrada({ app }) {
  const { dispatch } = useStore();
  const [nombre, setNombre] = useState('Isaac');
  const [paso, setPaso] = useState('inicio');

  const entrar = (e) => {
    e?.preventDefault();
    setPaso('verificando');
    setTimeout(() => {
      dispatch({ type: 'login', nombre: nombre.trim() || 'Isaac' });
      dispatch({ type: 'abrir', svc: app });
    }, 1400);
  };

  return (
    <div className="pantalla" style={{ gap: 26, padding: '18px 28px 28px' }}>
      <BotonSalir />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 26 }}>
      <Marca app={app} />
      {paso === 'verificando' ? (
        <div className="tarjeta aparecer" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div className="hex brilla" style={{ width: 44, height: 50, background: '#F2C060', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="shield" size={24} color="#121212" weight="bold" />
          </div>
          <div>
            <b style={{ fontSize: 16 }}>Verificando con HIVE</b>
            <p className="muted" style={{ fontSize: 14, marginTop: 2 }}>La misma cuenta sirve en todas las apps de Beesness</p>
          </div>
        </div>
      ) : (
        <form onSubmit={entrar} style={{ display: 'flex', flexDirection: 'column', gap: 14 }} className="aparecer">
          <div className="campo">
            <label htmlFor="nombre">Tu nombre</label>
            <input id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="given-name" />
          </div>
          <button type="submit" className="btn" style={{ background: '#F5F1E8', color: '#121212' }}><LogoHive /> Entrar con HIVE</button>
          <p className="muted" style={{ fontSize: 13, textAlign: 'center', lineHeight: 1.4 }}>Una sola cuenta para MueveTegus, UBike y MandaTegus. Demo sin datos reales.</p>
        </form>
      )}
      </div>
    </div>
  );
}

// Ya tiene cuenta HIVE en otra app: un toque y entra
export function Continuar({ app }) {
  const { estado, dispatch } = useStore();
  const otras = estado.abiertas.filter((x) => x !== app).map((x) => SERVICIOS[x].nombre);
  return (
    <div className="pantalla" style={{ gap: 26, padding: '18px 28px 28px' }}>
      <BotonSalir />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 26 }}>
      <Marca app={app} />
      <div className="tarjeta aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="fila" style={{ gap: 14 }}>
          <Avatar inicial={estado.sesion.nombre.slice(0, 1).toUpperCase()} color="#F2C060" tam={48} />
          <div style={{ flex: 1 }}>
            <b style={{ fontSize: 17 }}>{estado.sesion.nombre}</b>
            <p className="muted" style={{ fontSize: 13, marginTop: 2 }}>{estado.lugar?.nombre}</p>
            <p className="fila" style={{ gap: 6, marginTop: 4, color: '#5FD3A6', fontWeight: 700, fontSize: 13 }}><Icon name="shield" size={15} weight="bold" /> Cuenta HIVE verificada</p>
          </div>
        </div>
        <button type="button" className="btn" style={{ background: '#F5F1E8', color: '#121212' }} onClick={() => dispatch({ type: 'abrir', svc: app })}><LogoHive /> Continuar como {estado.sesion.nombre}</button>
      </div>
      <p className="muted" style={{ fontSize: 13, textAlign: 'center', lineHeight: 1.45 }}>
        {otras.length ? `Ya usas ${otras.join(' y ')}. No tienes que registrarte ni verificarte otra vez.` : 'No tienes que registrarte otra vez.'}
      </p>
      </div>
    </div>
  );
}
