import { Link, useNavigate } from 'react-router-dom';
import { esSocio, rolEn, useStore } from '../store';
import { APP_ROLES, ORDEN, SERVICIOS } from '../data';
import { AppIcono, Barra } from '../components/Comunes';
import Icon from '../components/Icon';
import Bee from '../components/Bee';

export default function Perfil() {
  const { estado, dispatch } = useStore();
  const nav = useNavigate();
  return (
    <div className="pantalla" style={{ padding: 0, gap: 0 }}>
      <Barra atras titulo="Tu perfil" />
      <div style={{ padding: '10px 20px 28px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="tarjeta fila">
          <div className="hex" style={{ width: 58, height: 66, background: '#F2C060', display: 'flex', alignItems: 'center', justifyContent: 'center', font: '800 24px var(--titulo)', color: '#121212' }}>
            {estado.sesion.nombre.slice(0, 1).toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: 22 }}>{estado.sesion.nombre}</h2>
            <p className="fila" style={{ gap: 6, marginTop: 4, color: '#5FD3A6', fontWeight: 700, fontSize: 14 }}><Icon name="shield" size={18} weight="bold" /> Verificado con HIVE</p>
            <p className="muted" style={{ fontSize: 14, marginTop: 2 }}>{estado.lugar?.nombre || 'UNAH'}</p>
          </div>
        </div>

        <Link to="/app/colmena" className="item">
          <Bee size={30} />
          <div style={{ flex: 1 }}><b>Tu racha y premios</b><small>{estado.racha} días · {estado.panales} panales para canjear</small></div>
          <Icon name="arrow" size={18} color="#8F877A" />
        </Link>
        {esSocio(estado) && (
          <Link to="/app/gana" className="item">
            <Icon name="coins" size={26} color="#5FD3A6" weight="bold" />
            <div style={{ flex: 1 }}><b>Tus ganancias</b><small>Lo que ganas, rendimiento por llenado y mantenimiento</small></div>
            <Icon name="arrow" size={18} color="#8F877A" />
          </Link>
        )}
        <Link to="/app/beneficios" className="item">
          <Icon name="gift" size={26} color="#F2C060" weight="bold" />
          <div style={{ flex: 1 }}><b>Beneficios y promociones</b><small>Lo que has ganado y ofertas de aliados</small></div>
          <Icon name="arrow" size={18} color="#8F877A" />
        </Link>

        <p className="etiqueta" style={{ marginTop: 6 }}>Cómo usas cada app</p>
        {Object.keys(APP_ROLES).filter((id) => estado.servicios.includes(id)).map((id) => {
          const actual = rolEn(estado, id);
          const otro = actual === 'socio' ? 'usuario' : 'socio';
          return (
            <button key={id} type="button" className="item" onClick={() => dispatch({ type: 'rolApp', svc: id, rol: otro })}>
              <AppIcono id={id} tam={40} />
              <div style={{ flex: 1 }}><b>{SERVICIOS[id].nombre} · {APP_ROLES[id][actual].nombre}</b><small>Cambiar a {APP_ROLES[id][otro].nombre.toLowerCase()}</small></div>
              <Icon name="arrow" size={18} color="#8F877A" />
            </button>
          );
        })}

        <p className="etiqueta" style={{ marginTop: 6 }}>Apps de Beesness en tu teléfono</p>
        <p className="muted" style={{ fontSize: 14, marginTop: -6 }}>Todas usan tu misma cuenta HIVE y tu misma racha.</p>
        {ORDEN.map((id) => {
          const sv = SERVICIOS[id];
          const on = estado.servicios.includes(id);
          const ultimo = on && estado.servicios.length === 1;
          return (
            <button key={id} type="button" className="item" aria-pressed={on} disabled={ultimo} onClick={() => dispatch({ type: 'toggleServicio', id })}
              style={{ border: `1.5px solid ${on ? sv.color : '#2F2B26'}` }}>
              <div className="hex" style={{ width: 40, height: 46, flex: 'none', background: on ? sv.color : '#3A352F', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={sv.icono} size={22} color={on ? sv.tinta : '#B3AA9B'} weight="bold" />
              </div>
              <div style={{ flex: 1 }}><b>{sv.nombre}</b><small>{on ? (ultimo ? 'Tu única app' : 'Instalada') : 'Toca para instalar'}</small></div>
              <span style={{ width: 46, height: 26, borderRadius: 13, background: on ? sv.color : '#3A352F', position: 'relative', flex: 'none' }}>
                <span style={{ position: 'absolute', top: 3, left: on ? 23 : 3, width: 20, height: 20, borderRadius: '50%', background: '#F5F1E8', transition: 'left .2s' }} />
              </span>
            </button>
          );
        })}

        <Link to="/app" className="btn btn-dorado" style={{ marginTop: 6 }}>Pantalla de inicio del teléfono</Link>
        <a href="/panel" className="btn btn-linea" target="_blank" rel="noreferrer"><Icon name="chart" size={20} /> Panel de organizaciones (PC)</a>
        <div className="fila" style={{ gap: 10 }}>
          <button type="button" className="btn btn-linea" style={{ flex: 1, color: '#B3AA9B' }} onClick={() => { dispatch({ type: 'reiniciar' }); nav('/app'); }}>Reiniciar demo</button>
          <button type="button" className="btn btn-linea" style={{ flex: 1, color: '#E2725B' }} onClick={() => { dispatch({ type: 'logout' }); nav('/app'); }}><Icon name="out" size={18} /> Salir</button>
        </div>
      </div>
    </div>
  );
}
