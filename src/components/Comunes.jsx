import { Link, useNavigate } from 'react-router-dom';
import { SERVICIOS } from '../data';
import { useEffect, useState } from 'react';
import { hoy, rachaHoy, semanaActual, useStore } from '../store';
import Bee from './Bee';
import Icon from './Icon';

const DIAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const hexPts = (w, h) => `${w / 2},1 ${w - 1},${h * 0.25} ${w - 1},${h * 0.75} ${w / 2},${h - 1} 1,${h * 0.75} 1,${h * 0.25}`;

// La semana de la racha: un hexágono por día, como la fila de días de Duolingo
export function SemanaRacha({ dias, tam = 36, animarHoy = false }) {
  const semana = semanaActual();
  const hoyF = hoy();
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', width: '100%' }} role="img"
      aria-label={`Esta semana usaste Beesness ${semana.filter((f) => dias.includes(f)).length} días`}>
      {semana.map((f, i) => {
        const fin = i > 4;
        const t = fin ? tam * 0.78 : tam;
        const h = t * 1.15;
        const hecho = dias.includes(f);
        const esHoy = f === hoyF;
        const fill = hecho ? '#F2C060' : fin ? 'transparent' : '#2A2622';
        return (
          <div key={f} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <div className={hecho && esHoy && animarHoy ? 'pop-tarde' : ''} style={{ position: 'relative', width: t, height: h, filter: hecho && esHoy ? 'drop-shadow(0 0 10px rgba(242,192,96,.7))' : 'none' }}>
              <svg width={t} height={h} viewBox={`0 0 ${t} ${h}`} style={{ position: 'absolute', inset: 0 }}>
                <polygon points={hexPts(t, h)} fill={fill} stroke={hecho ? '#F2C060' : esHoy ? '#F2C060' : fin ? '#3A352F' : 'none'}
                  strokeWidth={esHoy && !hecho ? 2 : 1.5} strokeDasharray={esHoy && !hecho ? '4 3' : 'none'} />
              </svg>
              {hecho && <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="checkSolo" size={t * 0.48} color="#121212" weight="bold" /></span>}
            </div>
            <span style={{ fontSize: 12, fontWeight: 800, color: esHoy ? '#F2C060' : fin ? '#5A5348' : '#B3AA9B' }}>{DIAS[i]}</span>
          </div>
        );
      })}
    </div>
  );
}

// Chip de la racha: dorado si hoy ya la extendiste, apagado si falta
export function ChipRacha() {
  const { estado } = useStore();
  const listo = rachaHoy(estado);
  return (
    <Link to="/app/colmena" className={'chip-racha' + (listo ? '' : ' apagado')} aria-label={`Tu racha: ${estado.racha} días${listo ? '' : ', hoy falta usar un servicio'}`}>
      <Bee size={26} color={listo ? '#F2C060' : '#6B645A'} /> <span>{estado.racha}</span>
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
  const [numero, setNumero] = useState(null);
  useEffect(() => {
    if (c?.tipo !== 'racha') return undefined;
    setNumero(c.antes);
    const t = setTimeout(() => setNumero(c.ahora), 900);
    return () => clearTimeout(t);
  }, [c]);
  if (!c) return null;
  const cerrar = () => dispatch({ type: 'cerrarCelebracion' });
  const de = SERVICIOS[c.de] || SERVICIOS.muevetegus;
  const a = SERVICIOS[c.a] || SERVICIOS.ubike;

  if (c.tipo === 'racha') {
    const subio = numero === c.ahora;
    const viernes = new Date().getDay() >= 5 || new Date().getDay() === 0;
    return (
      <div className="celebra" role="dialog" aria-modal="true" aria-label={`Racha de ${c.ahora} días`}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, width: '100%' }}>
          <div className="hex pop brilla" style={{ width: 124, height: 142, background: '#F2C060', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Bee size={84} color="#121212" />
          </div>
          <p key={numero} className={subio ? 'pop' : ''} style={{ font: '800 96px/1 var(--titulo)', color: '#F2C060', marginTop: 18, textShadow: subio ? '0 0 28px rgba(242,192,96,.45)' : 'none' }}>{numero ?? c.antes}</p>
          <p style={{ font: '700 22px var(--titulo)' }}>días de racha</p>
          <div className="tarjeta" style={{ width: '100%', marginTop: 22, padding: '16px 14px' }}>
            <SemanaRacha dias={estado.dias} tam={34} animarHoy />
          </div>
          <p className="muted" style={{ textAlign: 'center', lineHeight: 1.45, marginTop: 14, maxWidth: 300 }}>
            Usaste {a.nombre} hoy. {viernes ? 'El fin de semana no rompe tu racha.' : `Vuelve mañana para llegar a ${c.ahora + 1}.`}
          </p>
          {c.semana && <p className="premio-linea pop-tarde"><Icon name="hex" size={18} weight="fill" /> Semana completa, ganaste un panal</p>}
          {c.escudo && <p className="premio-linea pop-tarde"><Icon name="shield" size={18} weight="fill" /> Vuelo {de.nombre} a {a.nombre}, ganaste un escudo</p>}
        </div>
        <button type="button" className="btn btn-dorado" style={{ width: '100%' }} onClick={cerrar}>Continuar</button>
      </div>
    );
  }

  return (
    <div className="velo" role="dialog" aria-modal="true" aria-label="Vuelo conectado">
      <div className="modal pop">
        <div className="fila" style={{ gap: 0, position: 'relative', height: 90 }}>
          <div className="vuela" style={{ transform: 'rotate(-12deg)' }}><Bee size={72} color={de.color} /></div>
          <div className="vuela" style={{ animationDelay: '.3s', marginLeft: -14 }}><Bee size={72} color={a.color} /></div>
        </div>
        <p className="etiqueta" style={{ color: '#F2C060' }}>Vuelo conectado</p>
        <h2 style={{ fontSize: 26 }}>De {de.nombre} a {a.nombre}</h2>
        <p className="muted" style={{ lineHeight: 1.45 }}>Encadenaste dos servicios en el mismo trayecto y ganaste un escudo de cera. Protege tu racha un día de clase que no puedas usar Beesness.</p>
        <div className="fila" style={{ width: '100%' }}>
          <Link to="/app/colmena" className="btn btn-linea" style={{ flex: 1 }} onClick={cerrar}>Ver racha</Link>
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
