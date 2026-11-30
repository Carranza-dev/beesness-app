import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore, rolEn } from '../store';
import { CONDUCTORES, EDIFICIOS, LUGARES, ESTACIONES, PASAJEROS, PORTON, RUTA_VIAJE, SERVICIOS } from '../data';
import Mapa from '../components/Mapa';
import { Avatar, BotonesMapa, Chips, Estrellas, LogoServicio, PinMovil, PinPunto, hora12, SugerenciaEnApp, EncabezadoApp } from '../components/Comunes';
import Icon from '../components/Icon';
import BuscarLugar from '../components/BuscarLugar';

const DURACION = 9000;
const VERDE = SERVICIOS.muevetegus.color;

// Animación del viaje sobre la ruta
function useViaje(alTerminar) {
  const [t, setT] = useState(0);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const iniciar = () => {
    const t0 = performance.now();
    const paso = (ahora) => {
      const p = Math.min(1, (ahora - t0) / DURACION);
      setT(p);
      if (p < 1) raf.current = requestAnimationFrame(paso);
      else alTerminar();
    };
    raf.current = requestAnimationFrame(paso);
  };
  return { t, setT, iniciar };
}

// Clave de panal: 4 números en celdas de panal, como el PIN de Uber
export function ClavePanal({ clave, encendidas = 0, tam = 54 }) {
  const h = tam * 1.15;
  return (
    <div className="fila" style={{ gap: 6 }} aria-label={`Clave ${clave.split('').join(' ')}`}>
      {clave.split('').map((d, i) => {
        const on = i < encendidas;
        return (
          <div key={i} className={'hex' + (on ? ' pop' : '')} style={{ width: tam, height: h, background: on ? '#F2C060' : '#2A2622', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `800 ${Math.round(tam * 0.5)}px var(--titulo)`, color: on ? '#121212' : '#F5F1E8', transition: 'background .25s' }}>{d}</div>
        );
      })}
    </div>
  );
}

export default function MueveTegus() {
  const { estado } = useStore();
  const [t, setT] = useState(0);
  const [viajando, setViajando] = useState(false);
  const marcadores = useMemo(() => [
    { id: 'origen', lngLat: RUTA_VIAJE[0], nodo: <PinPunto color="#F5F1E8" />, etiqueta: 'Tu salida' },
    { id: 'destino', lngLat: PORTON.lngLat, nodo: <PinPunto color="#F2C060" />, etiqueta: 'Destino' },
  ], []);
  const movil = useMemo(() => ({ clave: 'carro', nodo: <PinMovil icono="car" color={VERDE} /> }), []);
  const socio = rolEn(estado, 'muevetegus') === 'socio';

  return (
    <div className="pantalla" style={{ padding: 0, gap: 0 }}>
      <div style={{ position: 'relative' }}>
        <Mapa centro={[-87.1545, 14.0778]} zoom={14.6} encuadre={RUTA_VIAJE} ruta={RUTA_VIAJE} progreso={t} movil={viajando ? movil : null} colorRuta={VERDE} marcadores={marcadores} altura={viajando ? 360 : 250} />
        <div style={{ position: 'absolute', left: 14, right: 14, top: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', pointerEvents: 'none' }}>
          <EncabezadoApp app="muevetegus" />
          <div style={{ pointerEvents: 'auto' }}><BotonesMapa /></div>
        </div>
      </div>
      <div className="hoja">
        <div className="agarre" />
        {socio ? <VistaSocio setT={setT} setViajando={setViajando} /> : <VistaUsuario setT={setT} setViajando={setViajando} />}
      </div>
    </div>
  );
}

/* ---------------- Usuario: busca un conductor ---------------- */
function VistaUsuario({ setT, setViajando }) {
  const { estado, dispatch } = useStore();
  const nav = useNavigate();
  const lugar = estado.lugar || { id: 'unah', nombre: 'UNAH' };
  const [fase, setFase] = useState('buscar'); // buscar · opciones · perfil · reservado · viajando · finalizado
  const [destino, setDestino] = useState(lugar.id);
  const [otroLugar, setOtroLugar] = useState(null);
  const [modo, setModo] = useState('llegar');
  const [hora, setHora] = useState('07:00');
  const [edificio, setEdificio] = useState('B2');
  const [reservarBici, setReservarBici] = useState(true);
  const [elegido, setElegido] = useState(null);
  const [nota, setNota] = useState(0);
  const [otraHora, setOtraHora] = useState(false);
  const [cuando, setCuando] = useState('hoy'); // hoy · programar · rutina
  const [dia, setDia] = useState(1);
  const [diasRutina, setDiasRutina] = useState(['L', 'M', 'X', 'J', 'V']);
  const [clave] = useState(() => String(Math.floor(1000 + Math.random() * 9000)));
  const [ingresada, setIngresada] = useState(0);
  const viaje = useViaje(() => { setFase('finalizado'); setViajando(false); dispatch({ type: 'uso', svc: 'muevetegus' }); });
  useEffect(() => setT(viaje.t), [viaje.t]);

  const nombreDestino = destino === 'otro' ? (otroLugar?.corto || 'Otro destino') : (lugar.corto || lugar.nombre);
  const aUNAH = destino === 'otro' ? !!otroLugar?.aliadoUBike : !!lugar.aliadoUBike;
  // Hora de salida y llegada estimada de cada conductor, según la hora que pidió la persona
  const opciones = CONDUCTORES.map((c) => {
    const llegaMin = modo === 'llegar' ? c.difMin : c.difMin + 28;
    return { ...c, hora: hora12(hora, llegaMin), recoge: hora12(hora, llegaMin - 28) };
  })
    .sort((a, b) => Math.abs(a.difMin) - Math.abs(b.difMin));
  const c = opciones.find((x) => x.id === elegido);

  const empezar = () => { setFase('viajando'); setViajando(true); viaje.iniciar(); };
  const otraVez = () => { setFase('buscar'); setElegido(null); setNota(0); setIngresada(0); viaje.setT(0); };
  const DIAS_SEM = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const fechas = [1, 2, 3].map((n) => { const d = new Date(); d.setDate(d.getDate() + n); return { id: n, nombre: n === 1 ? 'Mañana' : d.toLocaleDateString('es-HN', { weekday: 'short', day: 'numeric' }) }; });
  const textoCuando = cuando === 'hoy' ? 'Hoy' : cuando === 'programar' ? fechas.find((f) => f.id === dia).nombre : `Rutina ${diasRutina.join(' ')}`;
  // Simula que el conductor escribe la clave de panal; al completarla empieza el viaje
  const simularClave = () => {
    [1, 2, 3, 4].forEach((n) => setTimeout(() => setIngresada(n), n * 380));
    setTimeout(empezar, 4 * 380 + 700);
  };
  const irAUBike = () => {
    if (!estado.servicios.includes('ubike')) dispatch({ type: 'servicios', lista: [...estado.servicios, 'ubike'] });
    nav(`/app/ubike?desde=muevetegus&edificio=${encodeURIComponent(edificio)}`);
  };

  const HORAS = ['06:30', '07:00', '07:30', '08:00', '09:00'];
  const elegirDestino = (id, l = null) => { setDestino(id); setOtroLugar(l); setFase('cuando'); };
  const iconoLugar = (l) => (l?.tipo === 'Universidad' ? 'student' : l?.tipo === 'Oficinas' ? 'briefcase' : 'pin');

  if (fase === 'buscar') return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h1 style={{ fontSize: 26 }}>¿A dónde vas?</h1>
      <div className="ruta-card">
        <div className="ruta-fila"><span className="punto desde" /><div><small>Desde</small><b>Tu casa · Col. Kennedy</b></div></div>
        <span className="ruta-linea" />
        <button type="button" className="ruta-fila ruta-hacia" onClick={() => setFase('otro')}>
          <span className="punto hacia" />
          <span className="buscar-falso"><Icon name="search" size={18} weight="bold" /> Buscar destino</span>
        </button>
      </div>
      <p className="etiqueta">Tus lugares</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: -6 }}>
        <button type="button" className="resultado" onClick={() => elegirDestino(lugar.id)}>
          <span className="resultado-icono" style={{ background: VERDE }}><Icon name={iconoLugar(lugar)} size={18} color="#F5F1E8" weight="bold" /></span>
          <span style={{ flex: 1, minWidth: 0 }}><b>{lugar.corto || lugar.nombre}</b><small>Donde estudias o trabajas · {lugar.direccion || 'Tegucigalpa'}</small></span>
          <Icon name="arrow" size={18} color="#8F877A" />
        </button>
        <button type="button" className="resultado" onClick={() => elegirDestino('otro', LUGARES.find((l) => l.id === 'multiplaza'))}>
          <span className="resultado-icono"><Icon name="clock" size={18} color="#F5F1E8" /></span>
          <span style={{ flex: 1, minWidth: 0 }}><b>Mall Multiplaza</b><small>Reciente · Blvd. Juan Pablo II</small></span>
          <Icon name="arrow" size={18} color="#8F877A" />
        </button>
      </div>
      <SugerenciaEnApp />
    </div>
  );

  if (fase === 'otro') return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <button type="button" className="fila" onClick={() => setFase('buscar')} style={{ background: 'none', border: 0, color: '#B3AA9B', padding: 0, gap: 6, fontWeight: 700 }}><Icon name="back" size={16} weight="bold" /> Atrás</button>
      <BuscarLugar placeholder="¿A dónde vas?" color={VERDE} textoConfirmar="Ir aquí" sugeridos={['multiplaza', 'metropolis', 'citymall', 'estadio']} onElegir={(l) => elegirDestino(l.id === lugar.id ? lugar.id : 'otro', l.id === lugar.id ? null : l)} autoFocus />
    </div>
  );

  if (fase === 'cuando') return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <button type="button" className="fila" onClick={() => setFase('buscar')} style={{ background: 'none', border: 0, color: '#B3AA9B', padding: 0, gap: 6, fontWeight: 700 }}><Icon name="back" size={16} weight="bold" /> Cambiar destino</button>
      <div className="ruta-card" style={{ padding: '12px 14px' }}>
        <div className="ruta-fila"><span className="punto desde" /><b style={{ fontSize: 15 }}>Col. Kennedy</b></div>
        <span className="ruta-linea" style={{ height: 10 }} />
        <div className="ruta-fila"><span className="punto hacia" /><b style={{ fontSize: 15 }}>{nombreDestino}</b></div>
      </div>
      <h1 style={{ fontSize: 24 }}>¿Cuándo?</h1>
      <div className="segmento" style={{ maxWidth: 'none' }}>
        {[['hoy', 'Hoy'], ['programar', 'Programar'], ['rutina', 'Todos los días']].map(([id, n]) => (
          <button key={id} type="button" className={cuando === id ? 'on' : ''} onClick={() => setCuando(id)} style={{ alignItems: 'center' }}><b style={{ fontSize: 14 }}>{n}</b></button>
        ))}
      </div>
      {cuando === 'programar' && <Chips opciones={fechas} valor={dia} onCambio={setDia} color={VERDE} />}
      {cuando === 'rutina' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="fila" style={{ gap: 6 }}>
            {DIAS_SEM.map((d) => {
              const on = diasRutina.includes(d);
              return <button key={d} type="button" className={'dia' + (on ? ' on' : '')} aria-pressed={on} onClick={() => setDiasRutina((x) => (on ? x.filter((y) => y !== d) : DIAS_SEM.filter((y) => x.includes(y) || y === d)))}>{d}</button>;
            })}
          </div>
          <p className="muted" style={{ fontSize: 13 }}>Para quien va a su trabajo o a clases cada día. El mismo conductor te recoge a la misma hora.</p>
        </div>
      )}
      <Chips opciones={[{ id: 'llegar', nombre: 'Quiero llegar a las' }, { id: 'salir', nombre: 'Quiero salir a las' }]} valor={modo} onCambio={setModo} color={VERDE} />
      <div className="horas">
        {HORAS.map((h) => (
          <button key={h} type="button" className={'hora' + (hora === h ? ' on' : '')} onClick={() => { setHora(h); setOtraHora(false); }}>{hora12(h)}</button>
        ))}
        {HORAS.includes(hora) && !otraHora
          ? <button type="button" className="hora" onClick={() => setOtraHora(true)}>Otra hora</button>
          : <label className="hora on"><input type="time" aria-label="Otra hora" value={hora} onChange={(e) => setHora(e.target.value || '07:00')} /></label>}
      </div>
      {aUNAH && (
        <div className="tarjeta" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 14 }}>
          <p style={{ fontWeight: 700, fontSize: 14 }}>¿A qué edificio vas?</p>
          <Chips opciones={EDIFICIOS} valor={edificio} onCambio={setEdificio} color={VERDE} />
          <button type="button" className="fila" onClick={() => setReservarBici((v) => !v)} aria-pressed={reservarBici} style={{ background: 'none', border: 0, padding: 0, color: 'inherit', textAlign: 'left', gap: 12 }}>
            <img src="/img/ubike.png" alt="" style={{ width: 30, height: 34, objectFit: 'contain' }} />
            <span style={{ flex: 1, fontSize: 14, lineHeight: 1.35 }}><b>Reservar una UBike en el portón</b><br /><span className="muted">Pedaleas del portón al {edificio} en 6 minutos en vez de caminar 18</span></span>
            <span className={'interruptor' + (reservarBici ? ' on' : '')} />
          </button>
        </div>
      )}
      <button type="button" className="btn btn-verde" onClick={() => setFase('opciones')}><Icon name="users" size={20} weight="bold" /> Ver {CONDUCTORES.length} conductores</button>
    </div>
  );

  if (fase === 'opciones') return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <button type="button" className="fila" onClick={() => setFase('cuando')} style={{ background: 'none', border: 0, color: '#B3AA9B', padding: 0, gap: 6, fontWeight: 700 }}><Icon name="back" size={16} weight="bold" /> Cambiar hora</button>
      <div>
        <h1 style={{ fontSize: 22 }}>Conductores a {nombreDestino}</h1>
        <p className="muted" style={{ marginTop: 4 }}>{textoCuando} · {modo === 'llegar' ? 'llegan' : 'salen'} cerca de las {hora12(hora)}</p>
      </div>
      {opciones.map((o) => (
        <button key={o.id} type="button" className="item" onClick={() => { setElegido(o.id); setFase('perfil'); }} style={{ alignItems: 'flex-start' }}>
          <Avatar inicial={o.inicial} color={o.color} tam={46} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="fila" style={{ justifyContent: 'space-between', gap: 8 }}><b>{o.nombre}</b><Estrellas valor={o.estrellas} /></div>
            <small style={{ display: 'block' }}>{o.carro} · desde {o.desde}</small>
            <div className="horario">
              <span><small>Sale</small>{o.recoge}</span>
              <Icon name="arrow" size={14} color="#5A5348" />
              <span><small>Llega aprox.</small>{o.hora}</span>
            </div>
            <div className="fila" style={{ gap: 10, marginTop: 6, fontSize: 13, fontWeight: 700 }}>
              <span className="muted">{o.asientos} {o.asientos === 1 ? 'asiento libre' : 'asientos libres'}</span>
              <span>L {o.aporte}</span>
            </div>
          </div>
        </button>
      ))}
    </div>
  );

  if (fase === 'perfil' && c) return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <button type="button" className="fila" onClick={() => setFase('opciones')} style={{ background: 'none', border: 0, color: '#B3AA9B', padding: 0, gap: 6, fontWeight: 700 }}><Icon name="back" size={16} weight="bold" /> Ver otros conductores</button>
      <div className="fila" style={{ gap: 14 }}>
        <Avatar inicial={c.inicial} color={c.color} tam={68} />
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: 22 }}>{c.nombre}</h1>
          <p className="muted" style={{ fontSize: 14, marginTop: 2 }}>{c.carrera}</p>
          <p className="fila" style={{ gap: 6, marginTop: 6, color: '#5FD3A6', fontWeight: 700, fontSize: 13 }}><Icon name="shield" size={16} weight="bold" /> Verificado con HIVE · {c.nivel}</p>
        </div>
      </div>
      <div className="tarjeta" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8, textAlign: 'center', padding: 12 }}>
        <div><b style={{ font: '800 20px var(--titulo)' }}>{c.estrellas.toFixed(1)}</b><p className="muted" style={{ fontSize: 12 }}>calificación</p></div>
        <div><b style={{ font: '800 20px var(--titulo)' }}>{c.viajes}</b><p className="muted" style={{ fontSize: 12 }}>viajes</p></div>
        <div><b style={{ font: '800 20px var(--titulo)' }}>L {c.aporte}</b><p className="muted" style={{ fontSize: 12 }}>tu parte</p></div>
      </div>
      <div className="item" style={{ background: '#2A2622' }}>
        <Icon name="car" size={22} color="#5FD3A6" />
        <div style={{ flex: 1 }}><b>{c.carro}</b><small>Placa {c.placa} · {c.asientos} {c.asientos === 1 ? 'asiento libre' : 'asientos libres'}</small></div>
      </div>
      <div className="item" style={{ background: '#2A2622' }}>
        <Icon name="route" size={22} color="#5FD3A6" />
        <div style={{ flex: 1 }}><b>Sale a las {c.recoge} desde {c.desde}</b><small>Llegada estimada a {nombreDestino}, {c.hora}</small></div>
      </div>
      <div className="etiquetas">{c.notas.map((n) => <span key={n}>{n}</span>)}</div>
      <p className="muted" style={{ fontSize: 13, lineHeight: 1.4 }}>Tu parte es el costo real del viaje dividido entre quienes van. Nadie paga más que el costo.</p>
      <button type="button" className="btn btn-verde" onClick={() => setFase('reservado')}>Reservar asiento</button>
    </div>
  );

  if (fase === 'reservado' && c) return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="fila"><Icon name="check" size={28} color="#5FD3A6" weight="fill" /><h1 style={{ fontSize: 22 }}>{cuando === 'rutina' ? 'Rutina programada' : cuando === 'programar' ? 'Viaje programado' : 'Asiento reservado'}</h1></div>
      <div className="item"><Avatar inicial={c.inicial} color={c.color} tam={40} /><div style={{ flex: 1 }}><b>{c.nombre.split(' ')[0]} sale a las {c.recoge}</b><small>{textoCuando} · {c.carro} · {c.placa}</small></div></div>
      {aUNAH && reservarBici && (
        <div className="item"><img src="/img/ubike.png" alt="" style={{ width: 30, height: 34, objectFit: 'contain' }} /><div style={{ flex: 1 }}><b>UBike reservada en el portón</b><small>Para que pedalees hasta el {edificio}</small></div></div>
      )}
      <div className="tarjeta" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center' }}>
        <p className="etiqueta" style={{ color: '#F2C060' }}>Tu clave de panal</p>
        <ClavePanal clave={clave} encendidas={ingresada} />
        <p className="muted" style={{ fontSize: 13, lineHeight: 1.4 }}>Al subir al carro, díctale tu clave a {c.nombre.split(' ')[0]}. El viaje empieza cuando la ingresa en su app.</p>
      </div>
      <div className="fila" style={{ gap: 10 }}>
        <button type="button" className="btn btn-linea" style={{ flex: 1, color: '#B3AA9B' }}><Icon name="chat" size={18} /> Mensaje</button>
        <button type="button" className="btn btn-verde" style={{ flex: 1.6 }} disabled={ingresada > 0} onClick={simularClave}>{ingresada > 0 ? 'Validando clave…' : `Demo: ${c.nombre.split(' ')[0]} ingresa la clave`}</button>
      </div>
    </div>
  );

  if (fase === 'viajando' && c) return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <p className="etiqueta" style={{ color: '#5FD3A6' }}>En camino con {c.nombre.split(' ')[0]}</p>
      <div className="fila" style={{ justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 24 }}>Llegas en</h1>
        <b style={{ font: '800 34px var(--titulo)', color: '#5FD3A6' }}>{Math.max(0, Math.round(18 * (1 - viaje.t)))} min</b>
      </div>
      <div style={{ height: 8, borderRadius: 4, background: '#3A352F', overflow: 'hidden' }}><div style={{ width: `${viaje.t * 100}%`, height: '100%', background: VERDE }} /></div>
      <p className="muted" style={{ fontSize: 14 }}>Tu viaje se comparte en vivo con tu contacto de confianza.</p>
    </div>
  );

  if (fase === 'finalizado' && c) return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center', padding: '4px 0' }}>
        <div className="hex pop" style={{ width: 58, height: 66, background: VERDE, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="checkSolo" size={30} color="#F5F1E8" weight="bold" /></div>
        <h1 style={{ fontSize: 24 }}>Viaje finalizado con éxito</h1>
        <p className="muted">Llegaste a {aUNAH ? 'la UNAH, portón principal' : nombreDestino} · pagaste L {c.aporte}</p>
      </div>
      <div className="tarjeta" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: 14 }}>
        <p style={{ fontWeight: 700, fontSize: 14 }}>¿Cómo estuvo tu viaje con {c.nombre.split(' ')[0]}?</p>
        <div className="fila" style={{ gap: 6 }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" aria-label={`${n} estrellas`} onClick={() => setNota(n)} style={{ background: 'none', border: 0, padding: 2 }}>
              <Icon name="star" size={30} color={n <= nota ? '#F2C060' : '#3A352F'} weight="fill" />
            </button>
          ))}
        </div>
      </div>
      {aUNAH && (
        <div style={{ background: '#F2C060', color: '#121212', borderRadius: 20, padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="fila" style={{ gap: 10 }}>
            <img src="/img/ubike.png" alt="" style={{ width: 32, height: 36, objectFit: 'contain' }} />
            <p style={{ font: '700 17px/1.3 var(--titulo)' }}>
              {reservarBici ? `Tu UBike te espera en el portón para ir al ${edificio}` : `Hay ${ESTACIONES.find((e) => e.id === 'porton').bicis} bicis en el portón. ¿Sigues en UBike al ${edificio}?`}
            </p>
          </div>
          <button type="button" className="btn btn-oscuro" onClick={irAUBike}>{reservarBici ? 'Ir a mi bici' : 'Tomar una bici'}</button>
        </div>
      )}
      <button type="button" className="btn btn-linea" onClick={otraVez}>Listo</button>
    </div>
  );

  return null;
}

/* ---------------- Socio: publica su viaje y acepta pasajeros ---------------- */
function VistaSocio({ setT, setViajando }) {
  const { estado, dispatch } = useStore();
  const lugar = estado.lugar || { id: 'unah', nombre: 'UNAH' };
  const [fase, setFase] = useState('publicar'); // publicar · solicitudes · clave · viajando · finalizado
  const [hora, setHora] = useState('07:00');
  const [asientos, setAsientos] = useState(3);
  const [aceptados, setAceptados] = useState([]);
  const [rechazados, setRechazados] = useState([]);
  const [repetir, setRepetir] = useState('hoy');
  const [claves, setClaves] = useState({});
  const CLAVES = { ana: '4821', luis: '7305' };
  const viaje = useViaje(() => { setFase('finalizado'); setViajando(false); dispatch({ type: 'uso', svc: 'muevetegus' }); });
  const validados = aceptados.filter((id) => claves[id] === CLAVES[id]);
  const todosArriba = aceptados.length > 0 && validados.length === aceptados.length;
  useEffect(() => setT(viaje.t), [viaje.t]);
  const aporte = Math.round(135 / (asientos + 1) / 5) * 5;
  const ganancia = aporte * aceptados.length;

  if (fase === 'publicar') return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h1 style={{ fontSize: 24 }}>Publica tu viaje</h1>
      <div className="item" style={{ background: '#2A2622' }}><Icon name="route" size={22} color="#5FD3A6" /><div style={{ flex: 1 }}><b>Col. Kennedy → {lugar.corto || lugar.nombre}</b><small>Tu ruta de siempre</small></div></div>
      <div className="fila" style={{ gap: 12 }}>
        <div className="campo" style={{ flex: 1, minWidth: 0 }}><label htmlFor="hora">Llegas a las</label><input id="hora" type="time" value={hora} onChange={(e) => setHora(e.target.value || '07:00')} /></div>
        <div className="campo" style={{ flex: 1 }}>
          <label>Asientos libres</label>
          <div className="fila" style={{ gap: 8, justifyContent: 'space-between', padding: '6px 8px', borderRadius: 14, border: '1px solid #2F2B26', background: '#1E1C19' }}>
            <button type="button" className="btn-icono" aria-label="Menos asientos" onClick={() => setAsientos((a) => Math.max(1, a - 1))}>−</button>
            <b style={{ font: '800 20px var(--titulo)' }}>{asientos}</b>
            <button type="button" className="btn-icono" aria-label="Más asientos" onClick={() => setAsientos((a) => Math.min(4, a + 1))}>+</button>
          </div>
        </div>
      </div>
      <Chips opciones={[{ id: 'hoy', nombre: 'Solo hoy' }, { id: 'manana', nombre: 'Mañana' }, { id: 'rutina', nombre: 'L a V, rutina' }]} valor={repetir} onCambio={setRepetir} color={VERDE} />
      <p className="muted" style={{ fontSize: 13, lineHeight: 1.4 }}>Cada pasajero aporta L {aporte}: el costo real del viaje (L 135) dividido entre todos los que van, tú incluido.</p>
      <button type="button" className="btn btn-verde" onClick={() => setFase('solicitudes')}>Publicar viaje</button>
      <SugerenciaEnApp />
      <Link to="/app/gana" className="item"><Icon name="coins" size={22} color="#5FD3A6" weight="bold" /><div style={{ flex: 1 }}><b>Tus ganancias</b><small>Rendimiento, aliados y mantenimiento</small></div><Icon name="arrow" size={18} color="#8F877A" /></Link>
    </div>
  );

  if (fase === 'solicitudes') return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <p className="etiqueta" style={{ color: '#5FD3A6' }}>{repetir === 'rutina' ? 'Rutina publicada, L a V' : repetir === 'manana' ? 'Viaje de mañana publicado' : 'Viaje publicado'} · llegas {hora12(hora)}</p>
      <h1 style={{ fontSize: 22 }}>Quieren ir contigo</h1>
      {PASAJEROS.filter((p) => !rechazados.includes(p.id)).map((p) => {
        const ok = aceptados.includes(p.id);
        return (
          <div key={p.id} className="item" style={{ alignItems: 'flex-start', border: ok ? '1.5px solid #159A6C' : 0 }}>
            <Avatar inicial={p.inicial} color={p.color} tam={42} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="fila" style={{ justifyContent: 'space-between', gap: 8 }}><b>{p.nombre}</b><Estrellas valor={p.estrellas} /></div>
              <small style={{ display: 'block' }}>{p.carrera} · {p.viajes} viajes</small>
              <small style={{ display: 'block', marginTop: 2 }}>Sube en {p.sube}</small>
              {!ok && (
                <div className="fila" style={{ gap: 8, marginTop: 10 }}>
                  <button type="button" className="btn btn-verde" style={{ padding: '8px 14px', fontSize: 14 }} onClick={() => setAceptados((a) => [...a, p.id])}>Aceptar</button>
                  <button type="button" className="btn btn-linea" style={{ padding: '8px 14px', fontSize: 14, color: '#B3AA9B' }} onClick={() => setRechazados((r) => [...r, p.id])}>Rechazar</button>
                </div>
              )}
            </div>
            {ok && <Icon name="check" size={22} color="#5FD3A6" weight="fill" />}
          </div>
        );
      })}
      <button type="button" className="btn btn-verde" disabled={!aceptados.length} onClick={() => setFase('clave')}>
        <Icon name="nav" size={20} weight="bold" /> Ir a recoger {aceptados.length ? `a ${aceptados.length}` : ''}
      </button>
    </div>
  );

  if (fase === 'clave') return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h1 style={{ fontSize: 22 }}>Pide la clave de panal</h1>
      <p className="muted" style={{ fontSize: 14, marginTop: -4, lineHeight: 1.4 }}>Cada pasajero te dicta su clave al subir. Así confirmas que es la persona correcta. El viaje empieza cuando todos la tienen.</p>
      {PASAJEROS.filter((p) => aceptados.includes(p.id)).map((p) => {
        const ok = claves[p.id] === CLAVES[p.id];
        return (
          <div key={p.id} className="tarjeta" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 14, border: ok ? '1.5px solid #159A6C' : undefined }}>
            <div className="fila"><Avatar inicial={p.inicial} color={p.color} tam={34} /><b style={{ flex: 1 }}>{p.nombre}</b>{ok && <Icon name="check" size={22} color="#5FD3A6" weight="fill" />}</div>
            <label className="clave-entrada">
              <ClavePanal clave={(claves[p.id] || '').padEnd(4, '·')} encendidas={ok ? 4 : 0} tam={40} />
              <input inputMode="numeric" maxLength={4} aria-label={`Clave de ${p.nombre}`} value={claves[p.id] || ''} onChange={(e) => setClaves((c) => ({ ...c, [p.id]: e.target.value.replace(/\D/g, '') }))} />
            </label>
            {!ok && <p className="muted" style={{ fontSize: 12 }}>Demo, su clave es {CLAVES[p.id]}.</p>}
          </div>
        );
      })}
      <button type="button" className="btn btn-verde" disabled={!todosArriba} onClick={() => { setFase('viajando'); setViajando(true); viaje.iniciar(); }}><Icon name="nav" size={20} weight="bold" /> Empezar viaje</button>
    </div>
  );

  if (fase === 'viajando') return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <p className="etiqueta" style={{ color: '#5FD3A6' }}>Llevas {aceptados.length} {aceptados.length === 1 ? 'pasajero' : 'pasajeros'}</p>
      <div className="fila" style={{ justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 24 }}>Llegas en</h1>
        <b style={{ font: '800 34px var(--titulo)', color: '#5FD3A6' }}>{Math.max(0, Math.round(18 * (1 - viaje.t)))} min</b>
      </div>
      <div style={{ height: 8, borderRadius: 4, background: '#3A352F', overflow: 'hidden' }}><div style={{ width: `${viaje.t * 100}%`, height: '100%', background: VERDE }} /></div>
    </div>
  );

  return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center' }}>
        <div className="hex pop" style={{ width: 58, height: 66, background: VERDE, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="checkSolo" size={30} color="#F5F1E8" weight="bold" /></div>
        <h1 style={{ fontSize: 24 }}>Viaje finalizado con éxito</h1>
        <p className="muted">Llegaste a {lugar.corto || lugar.nombre} con {aceptados.length} {aceptados.length === 1 ? 'pasajero' : 'pasajeros'}</p>
      </div>
      <div className="tarjeta" style={{ textAlign: 'center' }}>
        <p className="muted" style={{ fontSize: 13 }}>Ganaste en este viaje</p>
        <p style={{ font: '800 40px var(--titulo)', color: '#5FD3A6' }}>L {ganancia}</p>
      </div>
      <div className="fila" style={{ gap: 10 }}>
        <Link to="/app/gana" className="btn btn-linea" style={{ flex: 1, color: '#5FD3A6' }}>Ver ganancias</Link>
        <button type="button" className="btn btn-verde" style={{ flex: 1 }} onClick={() => { setFase('publicar'); setAceptados([]); setRechazados([]); viaje.setT(0); }}>Listo</button>
      </div>
    </div>
  );
}
