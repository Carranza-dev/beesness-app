import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../store';
import { LUGARES, ROLES } from '../data';
import { destinoInicial } from '../rutas';
import Icon from '../components/Icon';

// Primera vez: cómo vas a usar Beesness y dónde estudias o trabajas
export default function Cuenta() {
  const { estado, dispatch } = useStore();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const sig = params.get('sig');
  const solo = params.get('solo');
  const [paso, setPaso] = useState('rol');
  const [rol, setRol] = useState(estado.rol || null);
  const [lugar, setLugar] = useState(estado.lugar?.id || null);
  const [trabajo, setTrabajo] = useState('');
  if (!estado.sesion) return <Navigate to="/app" replace />;

  const terminar = () => {
    const elegido = lugar === 'trabajo'
      ? { id: 'trabajo', nombre: trabajo.trim() || 'Mi trabajo', tipo: 'Trabajo' }
      : LUGARES.find((l) => l.id === lugar);
    dispatch({ type: 'cuenta', rol, lugar: elegido });
    if (solo) nav(`/app/${solo}`, { replace: true });
    else if (!estado.servicios.length) nav(`/app/elegir${sig ? `?sig=${encodeURIComponent(sig)}` : ''}`, { replace: true });
    else nav(destinoInicial(estado.servicios, sig), { replace: true });
  };

  return (
    <div className="pantalla" style={{ padding: '28px 22px', gap: 18 }}>
      <div className="fila" style={{ gap: 6 }} aria-label={`Paso ${paso === 'rol' ? 1 : 2} de 2`}>
        <span style={{ flex: 1, height: 4, borderRadius: 2, background: '#F2C060' }} />
        <span style={{ flex: 1, height: 4, borderRadius: 2, background: paso === 'lugar' ? '#F2C060' : '#3A352F' }} />
      </div>

      {paso === 'rol' ? (
        <>
          <div className="aparecer">
            <p className="etiqueta" style={{ color: '#F2C060' }}>Hola, {estado.sesion.nombre}</p>
            <h1 style={{ fontSize: 30, lineHeight: 1.1, marginTop: 8 }}>¿Cómo vas a usar Beesness?</h1>
            <p className="muted" style={{ lineHeight: 1.45, marginTop: 8 }}>Puedes cambiarlo después en tu perfil.</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {Object.entries(ROLES).map(([id, r]) => {
              const on = rol === id;
              return (
                <button key={id} type="button" className="item aparecer" aria-pressed={on} onClick={() => setRol(id)}
                  style={{ padding: 18, alignItems: 'flex-start', border: `2px solid ${on ? '#F2C060' : '#2F2B26'}`, background: on ? '#1E1C19' : '#161513' }}>
                  <div className="hex" style={{ width: 54, height: 62, flex: 'none', background: on ? '#F2C060' : '#3A352F', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name={r.icono} size={28} color={on ? '#121212' : '#B3AA9B'} weight="bold" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <b style={{ fontSize: 19 }}>{r.nombre}</b>
                    <p style={{ fontWeight: 700, color: '#F2C060', fontSize: 14, marginTop: 2 }}>{r.frase}</p>
                    <small style={{ display: 'block', marginTop: 6, lineHeight: 1.4 }}>{r.detalle}</small>
                  </div>
                </button>
              );
            })}
          </div>
          <button type="button" className="btn btn-dorado" style={{ marginTop: 'auto' }} disabled={!rol} onClick={() => setPaso('lugar')}>Continuar</button>
        </>
      ) : (
        <>
          <div className="aparecer">
            <h1 style={{ fontSize: 30, lineHeight: 1.1 }}>¿Dónde estudias o trabajas?</h1>
            <p className="muted" style={{ lineHeight: 1.45, marginTop: 8 }}>Así te mostramos {rol === 'socio' ? 'pasajeros y paquetes' : 'conductores y estaciones'} que van hacia allá.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
            {LUGARES.map((l) => {
              const on = lugar === l.id;
              return (
                <button key={l.id} type="button" className="item" aria-pressed={on} onClick={() => setLugar(l.id)}
                  style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 2, padding: 14, border: `2px solid ${on ? '#F2C060' : '#2F2B26'}` }}>
                  <b style={{ fontSize: 17 }}>{l.nombre}</b><small>{l.detalle}</small>
                </button>
              );
            })}
            <button type="button" className="item" aria-pressed={lugar === 'trabajo'} onClick={() => setLugar('trabajo')}
              style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 2, padding: 14, border: `2px solid ${lugar === 'trabajo' ? '#F2C060' : '#2F2B26'}` }}>
              <b style={{ fontSize: 17 }}>Mi trabajo</b><small>Empresa u oficina</small>
            </button>
          </div>
          {lugar === 'trabajo' && (
            <div className="campo aparecer">
              <label htmlFor="trabajo">¿Dónde trabajas?</label>
              <input id="trabajo" value={trabajo} onChange={(e) => setTrabajo(e.target.value)} placeholder="Ej. Banco Atlántida, Blvd. Suyapa" />
            </div>
          )}
          <div className="fila" style={{ marginTop: 'auto', gap: 10 }}>
            <button type="button" className="btn btn-linea" onClick={() => setPaso('rol')}>Atrás</button>
            <button type="button" className="btn btn-dorado" style={{ flex: 1 }} disabled={!lugar} onClick={terminar}>Listo</button>
          </div>
        </>
      )}
    </div>
  );
}
