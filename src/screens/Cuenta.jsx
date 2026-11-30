import { useState } from 'react';
import { useStore } from '../store';
import { ROLES } from '../data';
import BuscarLugar from '../components/BuscarLugar';
import Icon from '../components/Icon';

// Primera vez: cómo vas a usar Beesness y dónde estudias o trabajas
export default function Cuenta() {
  const { estado, dispatch } = useStore();
  const [paso, setPaso] = useState('rol');
  const [rol, setRol] = useState(estado.rol || null);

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
          <button type="button" className="btn btn-dorado" style={{ marginTop: 'auto' }} disabled={!rol} onClick={() => { dispatch({ type: 'cuenta', rol }); setPaso('lugar'); }}>Continuar</button>
        </>
      ) : (
        <>
          <div className="aparecer">
            <h1 style={{ fontSize: 30, lineHeight: 1.1 }}>¿Dónde estudias o trabajas?</h1>
            <p className="muted" style={{ lineHeight: 1.45, marginTop: 8 }}>Búscalo en el mapa. Así te mostramos {rol === 'socio' ? 'pasajeros y paquetes' : 'viajes y servicios'} que van hacia allá.</p>
          </div>
          <BuscarLugar placeholder="Universidad, empresa u oficina" textoConfirmar="Es aquí" onElegir={(l) => dispatch({ type: 'cuenta', rol, lugar: l })} />
          <button type="button" className="btn btn-linea" style={{ marginTop: 'auto', color: '#B3AA9B' }} onClick={() => setPaso('rol')}>Atrás</button>
        </>
      )}
    </div>
  );
}
