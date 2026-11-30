import { Link, useNavigate } from 'react-router-dom';
import { SERVICIOS } from '../data';
import { useStore } from '../store';
import Bee from './Bee';
import Icon from './Icon';

// Panal semanal: 6 celdas alrededor y una al centro
export function PanalSemana({ celdas, tam = 26, centroLleno = false }) {
  const h = tam * 1.15;
  const celda = (i) => {
    const c = celdas[i];
    const fondo = c ? (c.dorada ? '#F2C060' : SERVICIOS[c.svc]?.color) : '#3A352F';
    return <div key={i} className={'hex' + (c?.dorada ? ' brilla' : '')} style={{ width: tam, height: h, background: fondo, boxShadow: c?.dorada ? '0 0 0 3px #FFE3A3' : 'none' }} />;
  };
  // orden visual: fila 1 (0,1), fila 2 (2, centro, 3), fila 3 (4,5)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }} aria-label={`${celdas.length} de 6 celdas esta semana`} role="img">
      <div style={{ display: 'flex', gap: 2 }}>{celda(0)}{celda(1)}</div>
      <div style={{ display: 'flex', gap: 2, marginTop: -h * 0.25 }}>
        {celda(2)}
        <div className="hex" style={{ width: tam, height: h, background: centroLleno ? '#F2C060' : '#2A2622', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Bee size={tam * 0.6} color={centroLleno ? '#121212' : '#5A5348'} />
        </div>
        {celda(3)}
      </div>
      <div style={{ display: 'flex', gap: 2, marginTop: -h * 0.25 }}>{celda(4)}{celda(5)}</div>
    </div>
  );
}

export function ChipRacha() {
  const { estado } = useStore();
  return (
    <Link to="/app/colmena" className="chip-racha" aria-label={`Tu colmena: ${estado.racha} días de racha`}>
      <Bee size={26} /> <span>{estado.racha}</span>
    </Link>
  );
}

export function Barra({ titulo, sub, atras, derecha }) {
  const nav = useNavigate();
  return (
    <div className="barra">
      <div className="fila" style={{ gap: 10, minWidth: 0 }}>
        {atras && (
          <button type="button" className="btn-icono" onClick={() => (typeof atras === 'string' ? nav(atras) : nav(-1))} aria-label="Volver">
            <Icon name="back" size={20} weight="bold" />
          </button>
        )}
        <div style={{ minWidth: 0 }}>
          {sub && <p className="muted" style={{ fontSize: 13 }}>{sub}</p>}
          {titulo && <h1 style={{ fontSize: 24, lineHeight: 1.1 }}>{titulo}</h1>}
        </div>
      </div>
      {derecha ?? <ChipRacha />}
    </div>
  );
}

export function Banner({ marca = 'Texaco', texto = 'L 3 menos por galón para conductores Beesness', a = '/app/gana' }) {
  return (
    <Link to={a} className="banner">
      <div style={{ flex: 1 }}>
        <p className="marca">PATROCINADO · {marca.toUpperCase()}</p>
        <p className="texto">{texto}</p>
      </div>
      <span className="ver">Ver</span>
    </Link>
  );
}

export function LogoServicio({ id, tam = 40 }) {
  const sv = SERVICIOS[id];
  if (sv.logo) return <img src={sv.logo} alt="" style={{ width: tam, height: tam * 1.1, objectFit: 'contain' }} />;
  return (
    <div className="hex" style={{ width: tam, height: tam * 1.15, background: sv.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={sv.icono} size={tam * 0.5} color={sv.tinta} weight="bold" />
    </div>
  );
}

export function Celebracion() {
  const { estado, dispatch } = useStore();
  const c = estado.celebracion;
  if (!c) return null;
  const cerrar = () => dispatch({ type: 'cerrarCelebracion' });
  const de = SERVICIOS[c.de] || SERVICIOS.muevetegus;
  const a = SERVICIOS[c.a] || SERVICIOS.ubike;
  return (
    <div className="velo" role="dialog" aria-modal="true" aria-label={c.tipo === 'panal' ? 'Panal completo' : 'Vuelo conectado'}>
      <div className="modal pop">
        {c.tipo === 'vuelo' ? (
          <>
            <div className="fila" style={{ gap: 0, position: 'relative', height: 90 }}>
              <div className="vuela" style={{ transform: 'rotate(-12deg)' }}><Bee size={72} color={de.color} /></div>
              <div className="vuela" style={{ animationDelay: '.3s', marginLeft: -14 }}><Bee size={72} color={a.color} /></div>
            </div>
            <p className="etiqueta" style={{ color: '#F2C060' }}>Vuelo conectado</p>
            <h2 style={{ fontSize: 26 }}>De {de.nombre} a {a.nombre}</h2>
            <p className="muted" style={{ lineHeight: 1.45 }}>Encadenaste dos servicios en el mismo trayecto. Esta celda queda dorada en tu panal.</p>
          </>
        ) : (
          <>
            <div className="hex brilla" style={{ width: 96, height: 110, background: '#F2C060', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bee size={60} color="#121212" />
            </div>
            <p className="etiqueta" style={{ color: '#F2C060' }}>¡Panal completo!</p>
            <h2 style={{ fontSize: 26 }}>Ganaste un panal</h2>
            <p className="muted" style={{ lineHeight: 1.45 }}>Llenaste las 6 celdas de la semana. Cámbialo por un premio en cualquier servicio.</p>
          </>
        )}
        <div className="fila" style={{ width: '100%' }}>
          <Link to="/app/colmena" className="btn btn-linea" style={{ flex: 1 }} onClick={cerrar}>Ver colmena</Link>
          <button type="button" className="btn btn-dorado" style={{ flex: 1 }} onClick={cerrar}>Seguir</button>
        </div>
      </div>
    </div>
  );
}

// Marcadores para el mapa
export function PinEstacion({ bicis, activo }) {
  const vacio = bicis === 0;
  return (
    <div className="hex pin-estacion" style={{ background: activo ? '#F2C060' : vacio ? '#2A2622' : '#3A352F', color: activo ? '#121212' : vacio ? '#8F877A' : '#F2C060', width: activo ? 50 : 40, height: activo ? 57 : 46 }}>
      {bicis}
    </div>
  );
}

export function PinMovil({ icono, color, tinta = '#F5F1E8' }) {
  return (
    <div className="pin-movil" style={{ background: color }}>
      <Icon name={icono} size={24} color={tinta} weight="bold" />
    </div>
  );
}

export function PinAliado({ icono }) {
  return <div className="pin-aliado"><Icon name={icono} size={16} weight="bold" /></div>;
}

export function PinPunto({ color }) {
  return <div className="pin-punto" style={{ background: color }} />;
}

// Botones sobre el mapa: volver al panal de servicios (si hay varios) y la racha
export function BotonesMapa() {
  const { estado } = useStore();
  const varios = estado.servicios.length > 1;
  return (
    <div className="fila" style={{ gap: 8 }}>
      {varios && (
        <Link to="/app/inicio" className="btn-icono" style={{ background: 'rgba(18,18,18,.88)' }} aria-label="Ver todos tus servicios">
          <Icon name="hex" size={20} weight="bold" color="#F2C060" />
        </Link>
      )}
      {!varios && (
        <Link to="/app/perfil" className="btn-icono" style={{ background: 'rgba(18,18,18,.88)' }} aria-label="Tu perfil">
          <Icon name="user" size={20} />
        </Link>
      )}
      <ChipRacha />
    </div>
  );
}
