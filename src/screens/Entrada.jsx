import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../store';
import { ORDEN, SERVICIOS } from '../data';
import { destinoInicial } from '../rutas';
import { LogoServicio } from '../components/Comunes';
import Icon from '../components/Icon';

// Inicio de sesión con HIVE (simulado)
export default function Entrada() {
  const { estado, dispatch } = useStore();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const sig = params.get('sig');
  const solo = params.get('solo');
  const [nombre, setNombre] = useState('Isaac');
  const [paso, setPaso] = useState('inicio');
  const todos = params.has('todos');
  useEffect(() => { if (todos) dispatch({ type: 'servicios', lista: ORDEN }); }, [todos]);
  if (todos && estado.servicios.length < ORDEN.length) return null;

  const qs = () => { const q = new URLSearchParams(); if (sig) q.set('sig', sig); if (solo) q.set('solo', solo); const t = q.toString(); return t ? `?${t}` : ''; };

  if (estado.sesion && paso === 'inicio') {
    if (!estado.rol) return <Navigate to={`/app/cuenta${qs()}`} replace />;
    if (!estado.servicios.length) return <Navigate to="/app/elegir" replace />;
    return <Navigate to={destinoInicial(estado.servicios, sig)} replace />;
  }

  const entrar = (e) => {
    e?.preventDefault();
    setPaso('verificando');
    setTimeout(() => {
      dispatch({ type: 'login', nombre: nombre.trim() || 'Isaac' });
      if (!estado.rol) nav(`/app/cuenta${qs()}`, { replace: true });
      else if (solo) nav(`/app/${solo}`, { replace: true });
      else if (!estado.servicios.length) nav(`/app/elegir${sig ? `?sig=${encodeURIComponent(sig)}` : ''}`, { replace: true });
      else nav(destinoInicial(estado.servicios, sig), { replace: true });
    }, 1400);
  };

  const marca = solo ? SERVICIOS[solo] : null;

  return (
    <div className="pantalla" style={{ justifyContent: 'center', gap: 26, padding: 28 }}>
      <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, textAlign: 'center' }}>
        {marca ? <LogoServicio id={solo} tam={84} /> : <img src="/img/beesness.png" alt="Beesness" style={{ width: 150, height: 117, objectFit: 'contain' }} />}
        <h1 style={{ fontSize: 30 }}>{marca ? marca.nombre : 'Bienvenido'}</h1>
        <p className="muted" style={{ fontSize: 16, lineHeight: 1.45, maxWidth: 300 }}>
          {marca ? marca.lema : 'Una sola cuenta para moverte, pedalear y enviar en Tegucigalpa.'}
        </p>
      </div>

      {paso === 'verificando' ? (
        <div className="tarjeta aparecer" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div className="hex brilla" style={{ width: 44, height: 50, background: '#F2C060', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="shield" size={24} color="#121212" weight="bold" />
          </div>
          <div>
            <b style={{ fontSize: 16 }}>Verificando con HIVE</b>
            <p className="muted" style={{ fontSize: 14, marginTop: 2 }}>Tu identidad sirve para todos los servicios</p>
          </div>
        </div>
      ) : (
        <form onSubmit={entrar} style={{ display: 'flex', flexDirection: 'column', gap: 14 }} className="aparecer">
          <div className="campo">
            <label htmlFor="nombre">Tu nombre</label>
            <input id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="given-name" />
          </div>
          <button type="submit" className="btn" style={{ background: '#F5F1E8', color: '#121212' }}>
            <svg width="22" height="25" viewBox="0 0 64 74" aria-hidden="true"><polygon points="32,2 62,19 62,55 32,72 2,55 2,19" fill="#121212" /><polygon points="32,18 47,26.5 47,47.5 32,56 17,47.5 17,26.5" fill="#F2C060" /></svg>
            Entrar con HIVE
          </button>
          <p className="muted" style={{ fontSize: 13, textAlign: 'center', lineHeight: 1.4 }}>
            Verificación de identidad compartida por MueveTegus, UBike y MandaTegus. Demo sin datos reales.
          </p>
        </form>
      )}
      <p style={{ textAlign: 'center', fontSize: 13, color: '#8F877A' }}>by Beesness · Cada recurso cuenta</p>
    </div>
  );
}
