import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../store';
import { ORDEN, SERVICIOS } from '../data';
import { destinoInicial } from '../rutas';
import Icon from '../components/Icon';

// ¿Qué quieres usar? La persona toca las celdas de los servicios
export default function Elegir() {
  const { estado, dispatch } = useStore();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [sel, setSel] = useState(estado.servicios.length ? estado.servicios : ['muevetegus', 'ubike', 'mandategus']);
  if (!estado.sesion) return <Navigate to="/app" replace />;

  const alternar = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const seguir = () => {
    const lista = ORDEN.filter((id) => sel.includes(id));
    dispatch({ type: 'servicios', lista });
    nav(destinoInicial(lista, params.get('sig')), { replace: true });
  };

  return (
    <div className="pantalla" style={{ padding: '28px 22px', gap: 18 }}>
      <p className="etiqueta" style={{ color: '#F2C060' }}>Hola, {estado.sesion.nombre}</p>
      <h1 style={{ fontSize: 30, lineHeight: 1.1 }}>¿Qué quieres usar?</h1>
      <p className="muted" style={{ lineHeight: 1.45 }}>Elige uno o varios. Si eliges uno, la app es ese servicio. Puedes cambiarlo cuando quieras en tu perfil.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 6 }}>
        {ORDEN.map((id) => {
          const sv = SERVICIOS[id];
          const on = sel.includes(id);
          return (
            <button key={id} type="button" onClick={() => alternar(id)} aria-pressed={on} className="item aparecer"
              style={{ padding: 16, border: `2px solid ${on ? sv.color : '#2F2B26'}`, background: on ? '#1E1C19' : '#161513' }}>
              <div className="hex" style={{ width: 54, height: 62, flex: 'none', background: on ? sv.color : '#3A352F', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={sv.icono} size={28} color={on ? sv.tinta : '#B3AA9B'} weight="bold" />
              </div>
              <div style={{ flex: 1 }}>
                <b style={{ fontSize: 18 }}>{sv.nombre}</b>
                <small>{sv.lema}</small>
              </div>
              <Icon name={on ? 'check' : 'hex'} size={26} color={on ? sv.claro : '#5A5348'} weight={on ? 'fill' : 'regular'} />
            </button>
          );
        })}
      </div>
      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button type="button" className="btn btn-dorado" disabled={!sel.length} onClick={seguir}>
          {sel.length > 1 ? `Continuar con ${sel.length} servicios` : sel.length ? `Entrar a ${SERVICIOS[sel[0]].nombre}` : 'Elige al menos uno'}
        </button>
      </div>
    </div>
  );
}
