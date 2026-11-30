import { Link, useLocation, useNavigate } from 'react-router-dom';
import { APP_ROLES, PATROCINADORES, SERVICIOS } from '../data';
import { sugerencias } from '../sugerencias';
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
  const oro = useAcento();
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', width: '100%' }} role="img"
      aria-label={`Esta semana usaste Beesness ${semana.filter((f) => dias.includes(f)).length} días`}>
      {semana.map((f, i) => {
        const fin = i > 4;
        const t = fin ? tam * 0.78 : tam;
        const h = t * 1.15;
        const hecho = dias.includes(f);
        const esHoy = f === hoyF;
        const fill = hecho ? oro : fin ? 'transparent' : '#2A2622';
        return (
          <div key={f} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <div className={hecho && esHoy && animarHoy ? 'pop-tarde' : ''} style={{ position: 'relative', width: t, height: h, filter: hecho && esHoy ? 'drop-shadow(0 0 10px rgba(var(--acento-rgb),.7))' : 'none' }}>
              <svg width={t} height={h} viewBox={`0 0 ${t} ${h}`} style={{ position: 'absolute', inset: 0 }}>
                <polygon points={hexPts(t, h)} fill={fill} stroke={hecho ? oro : esHoy ? oro : fin ? '#3A352F' : 'none'}
                  strokeWidth={esHoy && !hecho ? 2 : 1.5} strokeDasharray={esHoy && !hecho ? '4 3' : 'none'} />
              </svg>
              {hecho && <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="checkSolo" size={t * 0.48} color="#121212" weight="bold" /></span>}
            </div>
            <span style={{ fontSize: 12, fontWeight: 800, color: esHoy ? oro : fin ? '#5A5348' : '#B3AA9B' }}>{DIAS[i]}</span>
          </div>
        );
      })}
    </div>
  );
}

// Color de realce según la app abierta: dorado en general, azul dentro de MandaTegus
export function useAcento() {
  const { pathname } = useLocation();
  return pathname.startsWith('/app/mandategus') ? '#3B7DD8' : '#F2C060';
}

// Chip de la racha: dorado si hoy ya la extendiste, apagado si falta
export function ChipRacha() {
  const { estado } = useStore();
  const acento = useAcento();
  const listo = rachaHoy(estado);
  return (
    <Link to="/app/colmena" className={'chip-racha' + (listo ? '' : ' apagado')} aria-label={`Tu racha: ${estado.racha} días${listo ? '' : ', hoy falta usar un servicio'}`}>
      <Bee size={26} color={listo ? acento : '#6B645A'} /> <span>{estado.racha}</span>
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

// Imagen ilustrada de cada anuncio (dibujo propio, sin logos de marca)
function Ilustracion({ tipo, fondo }) {
  const ic = { llanta: 'llanta', taller: 'wrench', motor: 'motor', aceite: 'drop', lavado: 'carro2', gasolina: 'gas', bici: 'bike', caja: 'caja' }[tipo] || 'store';
  return (
    <svg width="76" height="76" viewBox="0 0 76 76" aria-hidden="true" style={{ flex: 'none', borderRadius: 16 }}>
      <defs><linearGradient id={`g-${tipo}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={fondo[0]} /><stop offset="1" stopColor={fondo[1]} /></linearGradient></defs>
      <rect width="76" height="76" rx="16" fill={`url(#g-${tipo})`} />
      <circle cx="60" cy="14" r="22" fill="#fff" opacity=".08" />
      <circle cx="10" cy="70" r="18" fill="#000" opacity=".18" />
      <path d="M0 58 Q 20 48 38 56 T 76 52 V76 H0Z" fill="#000" opacity=".22" />
      <foreignObject x="16" y="14" width="44" height="44"><Icon name={ic} size={44} color="#F5F1E8" weight="duotone" /></foreignObject>
    </svg>
  );
}

// Publicidad fija abajo de cada app: patrocinadores con imagen, según la app y lo que haces en ella
export function AnuncioFijo({ app }) {
  const { estado } = useStore();
  const rol = estado.roles?.[app] || 'usuario';
  const lista = PATROCINADORES.filter((p) => p.apps.includes(app) && (p.para === 'todos' || p.para === rol));
  const [i, setI] = useState(0);
  useEffect(() => {
    setI(0);
    if (lista.length < 2) return undefined;
    const t = setInterval(() => setI((v) => (v + 1) % lista.length), 6000);
    return () => clearInterval(t);
  }, [app, rol, lista.length]);
  const p = lista[i % lista.length];
  if (!p) return null;
  return (
    <aside className="anuncio-fijo" aria-label={`Patrocinado por ${p.marca}`}>
      <div key={p.id} className="anuncio aparecer">
        <Ilustracion tipo={p.imagen} fondo={p.fondo} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <p className="anuncio-tag">Patrocinado</p>
          <b className="anuncio-marca">{p.marca}</b>
          <p className="anuncio-oferta">{p.oferta}</p>
        </div>
      </div>
      {lista.length > 1 && <div className="anuncio-puntos">{lista.map((x, k) => <span key={x.id} className={k === i % lista.length ? 'on' : ''} />)}</div>}
    </aside>
  );
}

export function LogoServicio({ id, tam = 40 }) {
  const sv = SERVICIOS[id];
  if (sv.logo) return <img src={sv.logo} alt="" style={{ width: tam, height: tam * 1.1, objectFit: 'contain' }} />;
  if (sv.marca) return <img src={sv.marca} alt="" style={{ width: tam * 1.25, height: tam * 1.1, objectFit: 'contain' }} />;
  return (
    <div className="hex" style={{ width: tam, height: tam * 1.15, background: sv.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={sv.icono} size={tam * 0.5} color={sv.tinta} weight="bold" />
    </div>
  );
}

export function Celebracion() {
  const { estado, dispatch } = useStore();
  const c = estado.celebracion;
  const acento = useAcento();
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
          <div className="hex pop brilla" style={{ width: 124, height: 142, background: acento, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Bee size={84} color="#121212" />
          </div>
          <p key={numero} className={subio ? 'pop' : ''} style={{ font: '800 96px/1 var(--titulo)', color: acento, marginTop: 18, textShadow: subio ? '0 0 28px rgba(var(--acento-rgb),.45)' : 'none' }}>{numero ?? c.antes}</p>
          <p style={{ font: '700 22px var(--titulo)' }}>días de racha</p>
          <div className="tarjeta" style={{ width: '100%', marginTop: 22, padding: '16px 14px' }}>
            <SemanaRacha dias={estado.dias} tam={34} animarHoy />
          </div>
          <p className="muted" style={{ textAlign: 'center', lineHeight: 1.45, marginTop: 14, maxWidth: 300 }}>
            Usaste {a.nombre} hoy. {viernes ? 'El fin de semana no rompe tu racha.' : `Vuelve mañana para llegar a ${c.ahora + 1}.`}
          </p>
          {c.semana && <p className="premio-linea pop-tarde"><Icon name="hex" size={18} weight="fill" /> Semana completa, ganaste un panal</p>}
          {c.protector && <p className="premio-linea pop-tarde"><Icon name="shield" size={18} weight="fill" /> {de.nombre} + {a.nombre}, ganaste un protector de racha</p>}
        </div>
        <button type="button" className="btn btn-dorado" style={{ width: '100%' }} onClick={cerrar}>Continuar</button>
      </div>
    );
  }

  return <AvisoCombinado de={de} a={a} cerrar={cerrar} />;
}

// Aviso breve cuando combina dos servicios el mismo día que ya tenía racha
function AvisoCombinado({ de, a, cerrar }) {
  useEffect(() => {
    const t = setTimeout(cerrar, 4000);
    return () => clearTimeout(t);
  }, [cerrar]);
  return (
    <div className="aviso aparecer" role="status">
      <div className="hex" style={{ width: 40, height: 46, flex: 'none', background: 'var(--acento)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="shield" size={22} color="#121212" weight="fill" />
      </div>
      <div style={{ flex: 1 }}>
        <b>Ganaste un protector de racha</b>
        <small>Combinaste {de.nombre} y {a.nombre} en el mismo trayecto</small>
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
  const acento = useAcento();
  return (
    <div className="fila" style={{ gap: 8 }}>
      <Link to="/app/inicio" className="btn-icono" style={{ background: 'rgba(18,18,18,.88)' }} aria-label="Tus apps de Beesness">
        <Icon name="hex" size={20} weight="bold" color={acento} />
      </Link>
      <ChipRacha />
    </div>
  );
}

// La sugerencia más útil dentro de una app
export function SugerenciaEnApp() {
  const { estado } = useStore();
  const sug = sugerencias(estado)[0];
  return sug ? <SugerenciaApp key={sug.app} sug={sug} compacta /> : null;
}

// Foto de perfil de ejemplo: inicial dentro de un hexágono
export function Avatar({ inicial, color = '#F2C060', tam = 48 }) {
  return (
    <div className="hex" style={{ width: tam, height: tam * 1.15, flex: 'none', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', font: `800 ${Math.round(tam * 0.42)}px var(--titulo)`, color: '#121212' }}>
      {inicial}
    </div>
  );
}

export function Estrellas({ valor }) {
  const acento = useAcento();
  return <span className="fila" style={{ gap: 3, display: 'inline-flex', color: acento, fontWeight: 800 }}><Icon name="star" size={14} weight="fill" />{valor.toFixed(1)}</span>;
}

// Opciones en fila (una sola elegida)
export function Chips({ opciones, valor, onCambio, color = '#F2C060' }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }} role="radiogroup">
      {opciones.map((o) => {
        const id = typeof o === 'string' ? o : o.id;
        const nombre = typeof o === 'string' ? o : o.nombre;
        const on = valor === id;
        return (
          <button key={id} type="button" role="radio" aria-checked={on} className={'chip' + (on ? ' on' : '')} style={on ? { background: color, borderColor: color } : null} onClick={() => onCambio(id)}>{nombre}</button>
        );
      })}
    </div>
  );
}

// Hora "07:00" + minutos → "6:50 a. m."
export function hora12(hhmm, mas = 0) {
  const [h, m] = hhmm.split(':').map(Number);
  const total = (h * 60 + m + mas + 1440) % 1440;
  const hh = Math.floor(total / 60), mm = total % 60;
  return `${hh % 12 || 12}:${String(mm).padStart(2, '0')} ${hh < 12 ? 'a. m.' : 'p. m.'}`;
}

// Ícono de app como en la pantalla de inicio del teléfono
export function AppIcono({ id, tam = 62, progreso = null }) {
  const sv = SERVICIOS[id];
  return (
    <span className="app-icono" style={{ width: tam, height: tam, borderRadius: tam * 0.24, background: sv.marca ? '#FFFFFF' : `linear-gradient(150deg, ${sv.claro}, ${sv.color} 60%)` }}>
      {sv.marca
        ? <img src={sv.marca} alt="" style={{ width: tam * 0.74, height: tam * 0.74, objectFit: 'contain' }} />
        : <Icon name={sv.icono} size={tam * 0.52} color={sv.tinta} weight="bold" />}
      {progreso !== null && (
        <span className="app-instalando">
          <svg width={tam * 0.5} height={tam * 0.5} viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="4" /><circle cx="18" cy="18" r="15" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray={`${progreso * 94.2} 94.2`} transform="rotate(-90 18 18)" strokeLinecap="round" /></svg>
        </span>
      )}
    </span>
  );
}

// Tarjeta para descargar otra app de Beesness según el uso
export function SugerenciaApp({ sug, compacta = false }) {
  const { dispatch } = useStore();
  const nav = useNavigate();
  const [p, setP] = useState(null);
  const [lista, setLista] = useState(false);
  if (!sug) return null;
  const descargar = () => {
    setP(0);
    const t0 = performance.now();
    const paso = (ahora) => {
      const v = Math.min(1, (ahora - t0) / 1500);
      setP(v);
      if (v < 1) requestAnimationFrame(paso);
      else { dispatch({ type: 'instalar', svc: sug.app }); setLista(true); setP(null); }
    };
    requestAnimationFrame(paso);
  };
  return (
    <div className={'sugerencia aparecer' + (compacta ? ' compacta' : '')}>
      <AppIcono id={sug.app} tam={compacta ? 44 : 52} progreso={p} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <p className="etiqueta" style={{ color: sug.servicio.claro, fontSize: 10.5 }}>{sug.motivo}</p>
        <b style={{ display: 'block', fontSize: 15, marginTop: 2 }}>{sug.servicio.nombre}</b>
        {!compacta && <small className="muted" style={{ display: 'block', lineHeight: 1.35, fontSize: 13 }}>{sug.texto}</small>}
      </div>
      {lista
        ? <button type="button" className="btn-obtener" onClick={() => nav(`/app/${sug.app}`, { state: { splash: true } })}>Abrir</button>
        : <button type="button" className="btn-obtener" disabled={p !== null} onClick={descargar}>{p !== null ? '…' : 'Obtener'}</button>}
    </div>
  );
}

// Encabezado de cada app: salir a la pantalla de inicio, nombre de la app y cómo la usas
// Botón atrás: primero retrocede dentro de la pantalla (si la app lo pide); si no, a la pantalla anterior
let manejadorAtras = null;
export function useAtras(fn) {
  useEffect(() => {
    manejadorAtras = fn;
    return () => { if (manejadorAtras === fn) manejadorAtras = null; };
  });
}
export function useIrAtras() {
  const nav = useNavigate();
  const loc = useLocation();
  return () => {
    if (manejadorAtras && manejadorAtras()) return;
    if (loc.key && loc.key !== 'default') nav(-1);
    else nav('/app');
  };
}

export function EncabezadoApp({ app }) {
  const { estado } = useStore();
  const nav = useNavigate();
  const sv = SERVICIOS[app];
  const rol = estado.roles?.[app];
  const etiqueta = APP_ROLES[app] && rol ? APP_ROLES[app][rol].nombre : null;
  const atras = useIrAtras();
  return (
    <div className="fila" style={{ gap: 8, pointerEvents: 'auto', minWidth: 0 }}>
      <button type="button" className="btn-icono" onClick={atras} aria-label="Atrás" style={{ background: 'rgba(18,18,18,.88)', flex: 'none' }}>
        <Icon name="back" size={20} weight="bold" />
      </button>
      <div className="fila" style={{ gap: 8, padding: '5px 14px 5px 5px', borderRadius: 999, background: 'rgba(18,18,18,.88)', minWidth: 0 }}>
        <LogoServicio id={app} tam={28} />
        <div style={{ minWidth: 0 }}>
          <b style={{ display: 'block', font: '700 16px/1.1 var(--titulo)' }}>{sv.nombre}</b>
          {etiqueta && <span style={{ display: 'block', fontSize: 11, fontWeight: 800, color: sv.claro, letterSpacing: '.04em' }}>{etiqueta}</span>}
        </div>
      </div>
    </div>
  );
}

// Descarga simulada de una app de Beesness (barra circular de 1.5 s)
export function useDescarga(svc) {
  const { estado, dispatch } = useStore();
  const [p, setP] = useState(null);
  const instalada = estado.servicios.includes(svc);
  const iniciar = () => {
    if (instalada || p !== null) return;
    setP(0);
    const t0 = performance.now();
    const paso = (ahora) => {
      const v = Math.min(1, (ahora - t0) / 1500);
      setP(v);
      if (v < 1) requestAnimationFrame(paso);
      else { dispatch({ type: 'instalar', svc }); setP(null); }
    };
    requestAnimationFrame(paso);
  };
  return { p, instalada, iniciar };
}

// Código en celdas hexagonales: abordaje en MueveTegus y apertura de casilleros HoneySpot
export function CodigoHex({ codigo, encendidas = 0, tam = 50, color = '#F2C060' }) {
  const h = tam * 1.15;
  return (
    <div className="fila" style={{ gap: 6 }} aria-label={`Código ${codigo.split('').join(' ')}`}>
      {codigo.split('').map((d, i) => {
        const on = i < encendidas;
        return <div key={i} className={'hex' + (on ? ' pop' : '')} style={{ width: tam, height: h, background: on ? color : '#2A2622', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `800 ${Math.round(tam * 0.5)}px var(--titulo)`, color: on ? '#121212' : '#F5F1E8', transition: 'background .25s' }}>{d}</div>;
      })}
    </div>
  );
}

// Casillero de HoneySpot: se ve cerrado o abierto
export function Casillero({ numero, abierto, color = '#3B7DD8' }) {
  return (
    <div className="casilleros" aria-label={`Casillero ${numero} ${abierto ? 'abierto' : 'cerrado'}`}>
      {Array.from({ length: 12 }, (_, i) => {
        const n = i + 9;
        const este = n === numero;
        return (
          <div key={n} className={'casillero' + (este ? ' este' : '') + (este && abierto ? ' abierto' : '')} style={este ? { borderColor: color } : null}>
            <span>{n}</span>
            {este && <Icon name={abierto ? 'unlock' : 'lock'} size={14} color={abierto ? '#5FD3A6' : color} weight="bold" />}
          </div>
        );
      })}
    </div>
  );
}

// Sello: el HoneySpot funciona con la tecnología de SecureBike
export function SelloSecureBike({ texto = 'Seguridad SecureBike' }) {
  return (
    <span className="sello-sb"><img src="/img/securebike.png" alt="" /> {texto}</span>
  );
}

// Lista de confirmaciones de hardware (cerradura, sensores)
export function PasosSeguridad({ pasos, hechos }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignSelf: 'stretch', textAlign: 'left' }}>
      {pasos.map((txt, i) => (
        <div key={txt} className="fila" style={{ gap: 10, opacity: hechos > i ? 1 : 0.35, transition: 'opacity .3s' }}>
          <Icon name={hechos > i ? 'check' : 'clock'} size={20} color={hechos > i ? '#5FD3A6' : '#8F877A'} weight={hechos > i ? 'fill' : 'regular'} />
          <span style={{ fontWeight: 700, fontSize: 14 }}>{txt}</span>
        </div>
      ))}
    </div>
  );
}
