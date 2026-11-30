import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore, rolEn, nombreNivel } from '../store';
import { CONDUCTORES, EDIFICIOS, LUGARES, ESTACIONES, PASAJEROS, PORTON, RUTA_VIAJE, SERVICIOS } from '../data';
import Mapa from '../components/Mapa';
import { Avatar, BotonesMapa, Chips, Estrellas, LogoServicio, PinMovil, PinPunto, hora12, SugerenciaEnApp, EncabezadoApp, useAtras } from '../components/Comunes';
import Icon from '../components/Icon';
import BuscarLugar from '../components/BuscarLugar';
import RuedaHora from '../components/RuedaHora';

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

// Código de abordaje: 4 números en celdas hexagonales, como el PIN de Uber
export function ClavePanal({ clave, encendidas = 0, tam = 54 }) {
  const h = tam * 1.15;
  return (
    <div className="fila" style={{ gap: 6 }} aria-label={`Código ${clave.split('').join(' ')}`}>
      {clave.split('').map((d, i) => {
        const on = i < encendidas;
        return (
          <div key={i} className={'hex' + (on ? ' pop' : '')} style={{ width: tam, height: h, background: on ? '#F2C060' : '#2A2622', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `800 ${Math.round(tam * 0.5)}px var(--titulo)`, color: on ? '#121212' : '#F5F1E8', transition: 'background .25s' }}>{d}</div>
        );
      })}
    </div>
  );
}

// Si el viaje llega a la UNAH (o sale de ahí), ofrece reservar una UBike
function PreguntaUBike({ reserva, onListo }) {
  const [edif, setEdif] = useState('B2');
  return (
    <div className="pregunta-ubike aparecer">
      <div className="fila" style={{ gap: 10 }}>
        <img src="/img/ubike.png" alt="" style={{ width: 34, height: 38, objectFit: 'contain' }} />
        <div style={{ flex: 1 }}>
          <b style={{ display: 'block', font: '800 16px var(--titulo)' }}>¿Quieres reservar una UBike?</b>
          <small style={{ color: '#3A352F', fontWeight: 700 }}>{reserva.regreso ? 'Pedalea de tu edificio al portón y llega a tiempo a tu ride' : 'El carro te deja en el portón; sigue en bici hasta tu edificio'}</small>
        </div>
      </div>
      <p style={{ fontSize: 13, fontWeight: 800, marginTop: 10 }}>{reserva.regreso ? '¿De qué edificio sales?' : '¿A qué edificio vas?'}</p>
      <div className="fila" style={{ gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
        {EDIFICIOS.map((e) => <button key={e} type="button" className={'chip-ubike' + (edif === e ? ' on' : '')} onClick={() => setEdif(e)}>{e}</button>)}
      </div>
      <div className="fila" style={{ gap: 8, marginTop: 12 }}>
        <button type="button" className="btn" style={{ flex: 1, padding: 11, background: 'transparent', border: '1.5px solid #121212', color: '#121212' }} onClick={() => onListo(null)}>No, gracias</button>
        <button type="button" className="btn btn-oscuro" style={{ flex: 1.4, padding: 11 }} onClick={() => onListo(edif)}>Reservar UBike</button>
      </div>
    </div>
  );
}

const diasTexto = (d) => (d.join('') === 'LMXJV' ? 'L a V' : d.join(' '));

// Ruta recomendada para suscribirse si hay asientos
function TarjetaRuta({ r, c, onSuscribir }) {
  const lleno = r.asientos === 0;
  const [mis, setMis] = useState(r.preferidos?.length ? r.preferidos : r.dias);
  const alternar = (d) => setMis((x) => (x.includes(d) ? x.filter((y) => y !== d) : r.dias.filter((y) => x.includes(y) || y === d)));
  return (
    <div className="tarjeta-ruta">
      <div className="fila" style={{ justifyContent: 'space-between', gap: 8 }}>
        <span className="fila" style={{ gap: 6 }}>
          {r.cercania && <span className="pill" style={{ color: r.dif === 0 ? '#121212' : '#F2C060', background: r.dif === 0 ? '#5FD3A6' : undefined }}>{r.cercania.toUpperCase()}</span>}
          <span className="pill" style={{ color: '#5FD3A6' }}>{diasTexto(r.dias)}</span>
        </span>
        <b style={{ fontSize: 14 }}>L {r.aporte} <span className="muted" style={{ fontWeight: 600, fontSize: 12 }}>por viaje</span></b>
      </div>
      <p style={{ font: '800 18px var(--titulo)', marginTop: 10 }}>{r.de} → {r.a}</p>
      {r.punto && <p className="fila" style={{ gap: 6, fontSize: 13, marginTop: 4, color: '#B3AA9B' }}><Icon name="pin" size={14} color="#5FD3A6" weight="fill" /> Recoge en {r.punto} · {r.distancia}</p>}
      <div className="horario" style={{ marginTop: 8 }}>
        <span><small>Pasa a las</small>{r.sale}</span>
        <Icon name="arrow" size={14} color="#5A5348" />
        <span><small>Llega aprox.</small>{r.llega}</span>
      </div>
      <div className="fila" style={{ gap: 10, marginTop: 12 }}>
        <Avatar inicial={c.inicial} color={c.color} tam={32} />
        <div style={{ flex: 1, minWidth: 0 }}><b style={{ fontSize: 14, display: 'block' }}>{c.nombre}</b><small className="muted" style={{ fontSize: 12 }}>{c.carro} · ★ {c.estrellas.toFixed(1)}</small></div>
        <span style={{ fontSize: 12, fontWeight: 800, color: lleno ? '#E2725B' : '#5FD3A6', textAlign: 'right' }}>{lleno ? 'Sin asientos' : `${r.asientos} ${r.asientos === 1 ? 'asiento' : 'asientos'}`}</span>
      </div>
      {!lleno && (
        <div style={{ marginTop: 12 }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: '#B3AA9B' }}>¿Qué días viajas con {c.nombre.split(' ')[0]}?</p>
          <div className="fila" style={{ gap: 6, marginTop: 8 }}>
            {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => {
              const maneja = r.dias.includes(d);
              const on = mis.includes(d);
              return <button key={d} type="button" className={'dia' + (on ? ' on' : '')} disabled={!maneja} aria-pressed={on} onClick={() => alternar(d)} style={{ width: 34, height: 34, fontSize: 13, opacity: maneja ? 1 : 0.25 }}>{d}</button>;
            })}
          </div>
          <p className="muted" style={{ fontSize: 12, marginTop: 6 }}>{mis.length ? `${mis.length} ${mis.length === 1 ? 'viaje' : 'viajes'} por semana · L ${mis.length * r.aporte} a la semana` : 'Elige al menos un día'}</p>
        </div>
      )}
      <button type="button" className={'btn ' + (lleno ? 'btn-linea' : 'btn-verde')} style={{ marginTop: 12, width: '100%', padding: 12, color: lleno ? '#B3AA9B' : undefined }} onClick={() => onSuscribir(mis)} disabled={lleno || !mis.length}>
        {lleno ? 'Avísame si se libera un asiento' : `Suscribirme ${mis.length === r.dias.length ? 'a toda la ruta' : `a ${diasTexto(mis)}`}`}
      </button>
    </div>
  );
}

// Ruta o viaje reservado: se abre para ver el código de abordaje
function TarjetaReserva({ r, c, onAbrir }) {
  return (
    <button type="button" className="tarjeta-reserva" onClick={onAbrir}>
      <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
        <span className="pill" style={{ color: '#F2C060' }}>{r.tipo === 'rutina' ? `${r.regreso ? 'REGRESO' : r.sentido === 'ida' ? 'IDA' : 'RUTINA'} · ${diasTexto(r.dias)}` : (r.cuandoTexto || 'Hoy').toUpperCase()}</span>
        <p style={{ font: '800 17px var(--titulo)', marginTop: 8 }}>{r.de} → {r.a}</p>
        <p className="muted" style={{ fontSize: 13, marginTop: 3 }}>Sale {r.sale} · {c.nombre.split(' ')[0]} · código {r.codigo}</p>
      </div>
      <Icon name="arrow" size={20} color="#F2C060" />
    </button>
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
  const [capa, setCapa] = useState(null); // rutas encontradas para dibujar en el mapa

  return (
    <div className="pantalla" style={{ padding: 0, gap: 0 }}>
      <div style={{ position: 'relative' }}>
        {capa
          ? <Mapa key="rutas" centro={capa.encuadre[0]} zoom={13.5} encuadre={capa.encuadre} rutas={capa.rutas} marcadores={capa.marcadores} altura={300} />
          : <Mapa key="viaje" centro={[-87.1545, 14.0778]} zoom={14.6} encuadre={RUTA_VIAJE} ruta={RUTA_VIAJE} progreso={t} movil={viajando ? movil : null} colorRuta={VERDE} marcadores={marcadores} altura={viajando ? 360 : 250} />}
        <div style={{ position: 'absolute', left: 14, right: 14, top: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', pointerEvents: 'none' }}>
          <EncabezadoApp app="muevetegus" />
          <div style={{ pointerEvents: 'auto' }}><BotonesMapa /></div>
        </div>
      </div>
      <div className="hoja">
        <div className="agarre" />
        {socio ? <VistaSocio setT={setT} setViajando={setViajando} /> : <VistaUsuario setT={setT} setViajando={setViajando} setCapa={setCapa} />}
      </div>
    </div>
  );
}

/* ---------------- Usuario: busca un conductor ---------------- */
// Trazo de una ruta entre dos puntos con una curva propia para cada conductor
function trazo(de, a, curva) {
  const [x1, y1] = de, [x2, y2] = a;
  const mx = (x1 + x2) / 2 - (y2 - y1) * curva, my = (y1 + y2) / 2 + (x2 - x1) * curva;
  return Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    return [(1 - t) ** 2 * x1 + 2 * (1 - t) * t * mx + t * t * x2, (1 - t) ** 2 * y1 + 2 * (1 - t) * t * my + t * t * y2];
  });
}
const COLORES_RUTA = ['#5FD3A6', '#8FB0EA', '#F2C060', '#E98BC5'];

function VistaUsuario({ setT, setViajando, setCapa }) {
  const { estado, dispatch } = useStore();
  const nav = useNavigate();
  const lugar = estado.lugar || { id: 'unah', nombre: 'UNAH' };
  const [fase, setFase] = useState('buscar'); // buscar · rutaDe · rutaA · rutas · otro · cuando · opciones · perfil · reserva · viajando · finalizado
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
  const [reservaId, setReservaId] = useState(null);
  const [rutaDe, setRutaDe] = useState(LUGARES.find((l) => l.id === 'kennedy'));
  const [rutaA, setRutaA] = useState(lugar);
  const [idaOn, setIdaOn] = useState(true);
  const [regresoOn, setRegresoOn] = useState(true);
  const [horaIda, setHoraIda] = useState('07:00'); // hora de llegada al destino
  const [horaRegreso, setHoraRegreso] = useState('17:00'); // hora de salida del destino
  const [editando, setEditando] = useState('ida'); // qué hora mueve la rueda
  const [diasViaje, setDiasViaje] = useState(['L', 'M', 'X', 'J', 'V']);
  const [mismoHorario, setMismoHorario] = useState(true);
  const [porDia, setPorDia] = useState({}); // { V: { ida: '09:00', regreso: '15:00' } }
  const [diaSel, setDiaSel] = useState('L');
  const viaje = useViaje(() => {
    setFase('finalizado'); setViajando(false); dispatch({ type: 'uso', svc: 'muevetegus' });
    const r = estado.reservasMT.find((x) => x.id === reservaId);
    if (r && r.tipo !== 'rutina') dispatch({ type: 'quitarReservaMT', id: r.id });
  });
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
  const otraVez = () => { setFase('buscar'); setElegido(null); setNota(0); setIngresada(0); setReservaId(null); viaje.setT(0); };
  const nuevoCodigo = () => String(Math.floor(1000 + Math.random() * 9000));
  const casa = 'Col. Kennedy';
  const destinoCorto = lugar.corto || lugar.nombre;
  const conductor = (id) => CONDUCTORES.find((x) => x.id === id);
  // Rutas publicadas por conductores que pasan cerca del origen y van al destino buscado
  const clave2 = `${rutaDe?.id}-${rutaA?.id}`;
  // Rides a la hora elegida o en horas cercanas (difMin: minutos de diferencia con la hora pedida)
  const BASE_RUTAS = [
    { c: 'daniela', difMin: 0, dias: ['L', 'M', 'X', 'J'], asientos: 1, aporte: 40, punto: 'parada de buses', distancia: 'a 450 m de tu punto' },
    { c: 'carlos', difMin: -10, dias: ['L', 'M', 'X', 'J', 'V'], asientos: 2, aporte: 45, punto: 'frente a la iglesia', distancia: 'a 200 m de tu punto' },
    { c: 'mariela', difMin: 20, dias: ['M', 'J', 'S'], asientos: 3, aporte: 45, punto: 'gasolinera del bulevar', distancia: 'a 600 m de tu punto' },
    { c: 'jose', difMin: -35, dias: ['L', 'X', 'V'], asientos: 0, aporte: 50, punto: 'entrada principal', distancia: 'a 300 m de tu punto' },
    { c: 'carlos', difMin: 55, dias: ['L', 'M', 'X', 'J', 'V'], asientos: 2, aporte: 45, punto: 'frente a la iglesia', distancia: 'a 200 m de tu punto', tarde: true },
  ];
  const textoDif = (d) => (d === 0 ? 'A tu hora' : `${Math.abs(d)} min ${d < 0 ? 'antes' : 'después'}`);
  // Ida: llega al destino cerca de la hora de llegada. Regreso: sale del destino cerca de la hora de salida.
  const SEMANA7 = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  // La rueda cambia la hora general o la del día elegido
  const horaActual = (t) => (mismoHorario ? (t === 'ida' ? horaIda : horaRegreso) : (porDia[diaSel]?.[t] || (t === 'ida' ? horaIda : horaRegreso)));
  const cambiarHora = (t, h) => {
    if (mismoHorario) { if (t === 'ida') setHoraIda(h); else setHoraRegreso(h); return; }
    setPorDia((p) => ({ ...p, [diaSel]: { ...p[diaSel], [t]: h } }));
  };
  const horasDe = (d) => (mismoHorario ? { ida: horaIda, regreso: horaRegreso } : { ida: porDia[d]?.ida || horaIda, regreso: porDia[d]?.regreso || horaRegreso });
  // Días con la misma hora se buscan juntos (por ejemplo L a J a las 7:00 y el viernes a las 9:00)
  const grupos = (sentido) => {
    const mapa = new Map();
    diasViaje.forEach((d) => { const h = horasDe(d)[sentido]; mapa.set(h, [...(mapa.get(h) || []), d]); });
    return [...mapa.entries()].map(([hora, dias]) => ({ hora, dias }));
  };
  const generar = (sentido, base, diasGrupo) => {
    if (!rutaDe || !rutaA) return [];
    const ida = sentido === 'ida';
    const desde = ida ? rutaDe : rutaA, hacia = ida ? rutaA : rutaDe;
    return BASE_RUTAS.map((b) => {
      const saleMin = ida ? b.difMin - 28 : b.difMin;
      const comunes = b.dias.filter((d) => diasGrupo.includes(d));
      return {
        id: `${sentido}-${b.c}-${b.difMin}-${clave2}-${base}-${diasGrupo.join('')}`, sentido, regreso: !ida, conductor: b.c, dias: b.dias, preferidos: comunes, asientos: b.asientos, aporte: b.aporte,
        sale: hora12(base, saleMin), llega: hora12(base, saleMin + 28), dif: b.difMin, cercania: textoDif(b.difMin),
        punto: `${desde.corto}, ${b.punto}`, distancia: b.distancia,
        de: desde.corto, a: hacia.corto, destinoId: hacia.id === lugar.id ? lugar.id : 'otro', otroLugar: hacia.id === lugar.id ? null : hacia,
        ubike: !!(ida ? hacia : desde).aliadoUBike,
      };
    }).filter((r) => r.preferidos.length && Math.abs(r.dif) <= 60 && !estado.reservasMT.some((x) => x.id === r.id))
      .sort((x, y) => Math.abs(x.dif) - Math.abs(y.dif));
  };
  const secciones = [
    ...(idaOn ? grupos('ida').map((g) => ({ sentido: 'ida', ...g, lista: generar('ida', g.hora, g.dias) })) : []),
    ...(regresoOn ? grupos('regreso').map((g) => ({ sentido: 'regreso', ...g, lista: generar('regreso', g.hora, g.dias) })) : []),
  ];
  const ridesIda = secciones.filter((x) => x.sentido === 'ida').flatMap((x) => x.lista);
  const rutasEncontradas = (secciones.find((x) => x.lista.length) || { lista: [] }).lista; // las que se dibujan en el mapa
  const [rutaVista, setRutaVista] = useState(null);
  useEffect(() => {
    if (fase !== 'rutas' || !rutaDe?.lngLat || !rutaA?.lngLat) { setCapa(null); return; }
    const curvas = [0.18, -0.12, 0.32, -0.28];
    const vaIda = rutasEncontradas[0]?.sentido !== 'regreso';
    const origen = vaIda ? rutaDe : rutaA, meta = vaIda ? rutaA : rutaDe;
    const puntos = rutasEncontradas.map((r, i) => [origen.lngLat[0] + (i - 1.5) * 0.0025, origen.lngLat[1] + ((i % 2) ? 0.002 : -0.002)]);
    setCapa({
      rutas: rutasEncontradas.map((r, i) => ({ coords: trazo(puntos[i], meta.lngLat, curvas[i % 4]), color: COLORES_RUTA[i % 4], activa: !rutaVista || rutaVista === r.id })),
      marcadores: [
        ...rutasEncontradas.map((r, i) => ({ id: r.id, lngLat: puntos[i], etiqueta: `Recoge ${conductor(r.conductor).nombre}`, nodo: <span className="pin-conductor" style={{ background: COLORES_RUTA[i % 4] }}>{conductor(r.conductor).inicial}</span> })),
        { id: 'destino', lngLat: meta.lngLat, nodo: <PinPunto color="#F5F1E8" />, etiqueta: meta.nombre },
      ],
      encuadre: [rutaDe.lngLat, rutaA.lngLat, ...puntos],
    });
  }, [fase, rutaDe?.id, rutaA?.id, rutasEncontradas.length, ridesIda.length, rutaVista]);
  useEffect(() => () => setCapa(null), []);

  const [recien, setRecien] = useState(false); // acaba de reservar: muestra la confirmación
  // Cada paso nuevo empieza desde arriba
  useEffect(() => { document.querySelector('.app .pantalla')?.scrollTo({ top: 0, behavior: 'smooth' }); }, [fase]);
  const suscribir = (r, dias) => {
    const nueva = { ...r, dias: dias || r.dias, tipo: 'rutina', codigo: nuevoCodigo(), nueva: true };
    dispatch({ type: 'reservaMT', reserva: nueva });
    abrirReserva(nueva);
    setRecien(true);
  };
  const abrirReserva = (r) => {
    setReservaId(r.id); setElegido(r.conductor); setIngresada(0); setRecien(false);
    if (r.destinoId === 'otro') { setDestino('otro'); setOtroLugar(r.otroLugar); } else { setDestino(lugar.id); setOtroLugar(null); }
    setFase('reserva');
  };
  const reserva = estado.reservasMT.find((x) => x.id === reservaId);
  const rcNombre = (r) => conductor(r.conductor)?.nombre.split(' ')[0] || 'Tu conductor';
  // Atrás dentro de MueveTegus: vuelve al paso anterior
  useAtras(() => {
    const previo = { rutaDe: 'buscar', rutaA: 'buscar', rutas: 'buscar', otro: 'buscar', cuando: 'buscar', opciones: 'cuando', perfil: 'opciones' }[fase];
    if (previo) { setFase(previo); return true; }
    if (fase === 'reserva' || fase === 'finalizado') { otraVez(); return true; }
    return fase === 'viajando';
  });
  const DIAS_SEM = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const fechas = [1, 2, 3].map((n) => { const d = new Date(); d.setDate(d.getDate() + n); return { id: n, nombre: n === 1 ? 'Mañana' : d.toLocaleDateString('es-HN', { weekday: 'short', day: 'numeric' }) }; });
  const textoCuando = cuando === 'hoy' ? 'Hoy' : cuando === 'programar' ? fechas.find((f) => f.id === dia).nombre : `Rutina ${diasRutina.join(' ')}`;
  // Simula que el conductor valida el código de abordaje; al completarlo empieza el viaje
  const simularClave = () => {
    const r = estado.reservasMT.find((x) => x.id === reservaId);
    setBiciViaje(r?.bici && !r?.regreso ? r.bici : null);
    [1, 2, 3, 4].forEach((n) => setTimeout(() => setIngresada(n), n * 380));
    setTimeout(empezar, 4 * 380 + 700);
  };
  // La UBike reservada desde MueveTegus queda como reserva real en UBike
  const reservarUBikeMT = (r, edif) => {
    dispatch({ type: 'reservaMT', reserva: { ...r, bici: edif, biciPreguntada: true } });
    if (!edif) return;
    const estEdif = (ESTACIONES.find((e) => e.nombre.includes(edif)) || ESTACIONES[0]).id;
    dispatch({ type: 'reservaUB', reserva: {
      id: 'mt-' + r.id, estacion: r.regreso ? estEdif : 'porton', bici: 'UB-0217', anclaje: 3, edificio: r.regreso ? 'portón' : edif, origen: 'MueveTegus',
      cuando: r.regreso ? `Antes de tu ride de las ${r.sale}` : `Al llegar en tu ride de las ${r.llega}`,
    } });
  };
  const [biciViaje, setBiciViaje] = useState(null); // edificio si el viaje lleva UBike reservada
  const irAUBike = () => {
    if (!estado.servicios.includes('ubike')) dispatch({ type: 'servicios', lista: [...estado.servicios, 'ubike'] });
    nav(`/app/ubike?desde=muevetegus&edificio=${encodeURIComponent(biciViaje || edificio)}`);
  };

  const HORAS = ['06:30', '07:00', '07:30', '08:00', '09:00'];
  const elegirDestino = (id, l = null) => { setDestino(id); setOtroLugar(l); setFase('cuando'); };
  const iconoLugar = (l) => (l?.tipo === 'Universidad' ? 'student' : l?.tipo === 'Oficinas' ? 'briefcase' : 'pin');

  if (fase === 'buscar') return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <p className="muted" style={{ fontSize: 14 }}>Hola, {estado.sesion?.nombre}</p>
        <h1 style={{ fontSize: 26 }}>Tus viajes</h1>
      </div>

      {estado.reservasMT.length > 0 && (
        <>
          <p className="etiqueta" style={{ marginTop: 2 }}>Tus reservas</p>
          {estado.reservasMT.map((r) => <TarjetaReserva key={r.id} r={r} c={conductor(r.conductor)} onAbrir={() => abrirReserva(r)} />)}
        </>
      )}

      <div className="tarjeta-otro">
        <div>
          <p className="etiqueta" style={{ color: '#5FD3A6' }}>Suscríbete a una ruta</p>
          <p className="muted" style={{ fontSize: 13, marginTop: 4 }}>Para ir los mismos días con el mismo conductor. Pon dónde te pueden recoger y a dónde vas.</p>
        </div>
        <div className="ruta-card">
          <button type="button" className="ruta-fila" onClick={() => setFase('rutaDe')}>
            <span className="punto desde" />
            <div style={{ flex: 1, minWidth: 0 }}><small>Te recogen en o cerca de</small><b style={{ display: 'block' }}>{rutaDe?.nombre || 'Elegir punto'}</b></div>
            <span className="enlace" style={{ color: '#5FD3A6', fontSize: 13 }}>Cambiar</span>
          </button>
          <span className="ruta-linea" />
          <button type="button" className="ruta-fila" onClick={() => setFase('rutaA')}>
            <span className="punto hacia" />
            <div style={{ flex: 1, minWidth: 0 }}><small>Destino</small><b style={{ display: 'block' }}>{rutaA?.nombre || 'Elegir destino'}</b></div>
            <span className="enlace" style={{ color: '#5FD3A6', fontSize: 13 }}>Cambiar</span>
          </button>
        </div>
        <div className="tramo">
          <div className="segmento" style={{ maxWidth: 'none', background: '#1E1C19' }}>
            {[['ambos', 'Ida y regreso'], ['ida', 'Solo ida'], ['regreso', 'Solo regreso']].map(([id, n]) => {
              const on = id === 'ambos' ? idaOn && regresoOn : id === 'ida' ? idaOn && !regresoOn : !idaOn && regresoOn;
              return (
                <button key={id} type="button" className={on ? 'on' : ''} style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '9px 4px' }}
                  onClick={() => { setIdaOn(id !== 'regreso'); setRegresoOn(id !== 'ida'); setEditando(id === 'regreso' ? 'regreso' : 'ida'); }}>
                  <b style={{ fontSize: 13 }}>{n}</b>
                </button>
              );
            })}
          </div>
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#B3AA9B' }}>¿Qué días vas?</p>
            <div className="fila" style={{ gap: 5, marginTop: 8 }}>
              {SEMANA7.map((d) => {
                const on = diasViaje.includes(d);
                return <button key={d} type="button" className={'dia' + (on ? ' on' : '')} aria-pressed={on} style={{ width: 34, height: 34, fontSize: 13 }}
                  onClick={() => { const nuevos = on ? diasViaje.filter((x) => x !== d) : SEMANA7.filter((x) => diasViaje.includes(x) || x === d); setDiasViaje(nuevos); if (!nuevos.includes(diaSel) && nuevos.length) setDiaSel(nuevos[0]); }}>{d}</button>;
              })}
            </div>
          </div>
          <button type="button" className="fila" onClick={() => setMismoHorario((v) => !v)} aria-pressed={mismoHorario} style={{ border: 0, background: 'none', color: 'inherit', padding: 0, gap: 12, textAlign: 'left' }}>
            <span style={{ flex: 1 }}><b style={{ display: 'block', font: '800 14px var(--titulo)' }}>Mismo horario todos los días</b><small style={{ color: '#B3AA9B', fontWeight: 700, fontSize: 12 }}>{mismoHorario ? 'Apágalo si algún día vas a otra hora' : 'Toca un día para darle su propia hora'}</small></span>
            <span className={'interruptor' + (mismoHorario ? ' on' : '')} style={mismoHorario ? { background: VERDE } : null} />
          </button>
          {!mismoHorario && (
            <div className="fila" style={{ gap: 5, flexWrap: 'wrap' }}>
              {diasViaje.map((d) => {
                const h = horasDe(d);
                return (
                  <button key={d} type="button" className={'dia-hora' + (diaSel === d ? ' on' : '')} onClick={() => setDiaSel(d)}>
                    <b>{d}</b><small>{idaOn ? hora12(h.ida).replace(' a. m.', 'a').replace(' p. m.', 'p') : ''}{idaOn && regresoOn ? '·' : ''}{regresoOn ? hora12(h.regreso).replace(' a. m.', 'a').replace(' p. m.', 'p') : ''}</small>
                  </button>
                );
              })}
            </div>
          )}
          <div className="fila" style={{ gap: 8 }}>
            {idaOn && (
              <button type="button" className={'hora-tramo' + (editando === 'ida' ? ' on' : '')} onClick={() => setEditando('ida')}>
                <small>Hora de llegada{mismoHorario ? '' : ` · ${diaSel}`}</small><b>{hora12(horaActual('ida'))}</b>
              </button>
            )}
            {regresoOn && (
              <button type="button" className={'hora-tramo' + (editando === 'regreso' || !idaOn ? ' on' : '')} onClick={() => setEditando('regreso')}>
                <small>Hora de salida{mismoHorario ? '' : ` · ${diaSel}`}</small><b>{hora12(horaActual('regreso'))}</b>
              </button>
            )}
          </div>
          {editando === 'regreso' || !idaOn
            ? <RuedaHora key={'regreso' + (mismoHorario ? '' : diaSel)} valor={horaActual('regreso')} onCambio={(h) => cambiarHora('regreso', h)} />
            : <RuedaHora key={'ida' + (mismoHorario ? '' : diaSel)} valor={horaActual('ida')} onCambio={(h) => cambiarHora('ida', h)} />}
        </div>
        <button type="button" className="btn btn-verde" disabled={!rutaDe || !rutaA || (!idaOn && !regresoOn) || !diasViaje.length} onClick={() => setFase('rutas')}><Icon name="search" size={20} weight="bold" /> Buscar rides</button>
      </div>

      <div className="tarjeta-otro">
      <div>
        <p className="etiqueta" style={{ color: '#5FD3A6' }}>Otro viaje</p>
        <p className="muted" style={{ fontSize: 13, marginTop: 4 }}>Ve a otro lado una sola vez, con alguien que aparte su asiento.</p>
      </div>
      <div className="ruta-card">
        <div className="ruta-fila"><span className="punto desde" /><div><small>Desde</small><b>Tu casa · {casa}</b></div></div>
        <span className="ruta-linea" />
        <button type="button" className="ruta-fila ruta-hacia" onClick={() => setFase('otro')}>
          <span className="punto hacia" />
          <span className="buscar-falso"><Icon name="search" size={18} weight="bold" /> ¿A dónde vas?</span>
        </button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <button type="button" className="resultado" onClick={() => elegirDestino(lugar.id)}>
          <span className="resultado-icono" style={{ background: VERDE }}><Icon name={iconoLugar(lugar)} size={18} color="#F5F1E8" weight="bold" /></span>
          <span style={{ flex: 1, minWidth: 0 }}><b>{destinoCorto}</b><small>Un viaje suelto · {lugar.direccion || 'Tegucigalpa'}</small></span>
          <Icon name="arrow" size={18} color="#8F877A" />
        </button>
        <button type="button" className="resultado" onClick={() => elegirDestino('otro', LUGARES.find((l) => l.id === 'multiplaza'))}>
          <span className="resultado-icono"><Icon name="clock" size={18} color="#F5F1E8" /></span>
          <span style={{ flex: 1, minWidth: 0 }}><b>Mall Multiplaza</b><small>Reciente · Blvd. Juan Pablo II</small></span>
          <Icon name="arrow" size={18} color="#8F877A" />
        </button>
      </div>
      </div>
      <SugerenciaEnApp />
    </div>
  );

  if (fase === 'rutaDe' || fase === 'rutaA') return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <button type="button" className="fila" onClick={() => setFase('buscar')} style={{ background: 'none', border: 0, color: '#B3AA9B', padding: 0, gap: 6, fontWeight: 700 }}><Icon name="back" size={16} weight="bold" /> Atrás</button>
      <h1 style={{ fontSize: 22 }}>{fase === 'rutaDe' ? '¿Dónde te pueden recoger?' : '¿A dónde vas?'}</h1>
      {fase === 'rutaDe' && <p className="muted" style={{ fontSize: 14, marginTop: -4 }}>Tu casa o un punto cercano, como una parada o una gasolinera.</p>}
      <BuscarLugar placeholder={fase === 'rutaDe' ? 'Colonia, parada o punto de encuentro' : 'Universidad, oficina o lugar'} color={VERDE} textoConfirmar={fase === 'rutaDe' ? 'Recógeme aquí' : 'Voy aquí'}
        sugeridos={fase === 'rutaDe' ? ['kennedy', 'multiplaza', 'citymall', 'metropolis'] : ['unah', 'metropolis', 'unitec', 'atlantida']}
        onElegir={(l) => { if (fase === 'rutaDe') setRutaDe(l); else setRutaA(l); setFase('buscar'); }} />
    </div>
  );

  if (fase === 'rutas') return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <button type="button" className="fila" onClick={() => setFase('buscar')} style={{ background: 'none', border: 0, color: '#B3AA9B', padding: 0, gap: 6, fontWeight: 700 }}><Icon name="back" size={16} weight="bold" /> Cambiar búsqueda</button>
      <p className="muted" style={{ fontSize: 13 }}>Ordenados por cercanía a tu hora. Cada color en el mapa es la ruta de un conductor; toca una tarjeta para resaltarla.</p>
      {secciones.map((sec) => {
        const ida = sec.sentido === 'ida';
        const lista = sec.lista;
        return (
          <div key={sec.sentido + sec.hora + sec.dias.join('')} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ marginTop: 6 }}>
              <p className="etiqueta" style={{ color: '#5FD3A6' }}>{ida ? 'Ida' : 'Regreso'} · {diasTexto(sec.dias)}</p>
              <h1 style={{ fontSize: 21, marginTop: 4 }}>{ida ? rutaDe.corto : rutaA.corto} → {ida ? rutaA.corto : rutaDe.corto}</h1>
              <p className="muted" style={{ marginTop: 2, fontSize: 14 }}>{lista.length} {lista.length === 1 ? 'ride' : 'rides'} con hora de {ida ? 'llegada' : 'salida'} cerca de las {hora12(sec.hora)}</p>
            </div>
            {lista.map((r, i) => (
              <div key={r.id} onMouseEnter={() => setRutaVista(r.id)} onMouseLeave={() => setRutaVista(null)} onClick={() => setRutaVista(r.id)} style={{ borderLeft: `4px solid ${COLORES_RUTA[i % 4]}`, borderRadius: 22, paddingLeft: 2 }}>
                <TarjetaRuta r={r} c={conductor(r.conductor)} onSuscribir={(dias) => suscribir(r, dias)} />
              </div>
            ))}
            {!lista.length && <p className="muted" style={{ fontSize: 14 }}>No hay rides para estos días cerca de esa hora.</p>}
          </div>
        );
      })}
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
      <Chips opciones={[{ id: 'llegar', nombre: 'Hora de llegada' }, { id: 'salir', nombre: 'Hora de salida' }]} valor={modo} onCambio={setModo} color={VERDE} />
      <RuedaHora valor={hora} onCambio={setHora} />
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
        <p className="muted" style={{ marginTop: 4 }}>{textoCuando} · hora de {modo === 'llegar' ? 'llegada' : 'salida'} cerca de las {hora12(hora)}</p>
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
          <p className="fila" style={{ gap: 6, marginTop: 6, color: '#5FD3A6', fontWeight: 700, fontSize: 13 }}><Icon name="shield" size={16} weight="bold" /> Verificado con HIVE · nivel {nombreNivel(c.nivel)}</p>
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
      <button type="button" className="btn btn-verde" onClick={() => {
        const r = { id: 'v' + Date.now(), tipo: cuando === 'rutina' ? 'rutina' : 'viaje', cuandoTexto: textoCuando, de: casa, a: nombreDestino, destinoId: destino, otroLugar, dias: cuando === 'rutina' ? diasRutina : null, sale: c.recoge, llega: c.hora, conductor: c.id, aporte: c.aporte, codigo: clave, bici: aUNAH && reservarBici ? edificio : null, ubike: aUNAH, biciPreguntada: true, nueva: true };
        dispatch({ type: 'reservaMT', reserva: r });
        if (r.bici) reservarUBikeMT(r, r.bici);
        setReservaId(r.id); setIngresada(0); setFase('reserva'); setRecien(true);
      }}>{cuando === 'rutina' ? 'Suscribirme a esta ruta' : 'Reservar asiento'}</button>
    </div>
  );

  if (fase === 'reserva' && reserva) {
    const rc = conductor(reserva.conductor);
    return (
      <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <button type="button" className="fila" onClick={otraVez} style={{ background: 'none', border: 0, color: '#B3AA9B', padding: 0, gap: 6, fontWeight: 700 }}><Icon name="back" size={16} weight="bold" /> Tus viajes</button>
        {recien ? (
          <div className="confirmado">
            <div className="hex pop" style={{ width: 54, height: 62, flex: 'none', background: '#159A6C', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="checkSolo" size={28} color="#F5F1E8" weight="bold" /></div>
            <div style={{ flex: 1 }}>
              <b style={{ display: 'block', font: '800 19px var(--titulo)' }}>¡Listo! {reserva.tipo === 'rutina' ? 'Tu ruta quedó reservada' : 'Tu asiento quedó reservado'}</b>
              <p style={{ fontSize: 13, marginTop: 3, color: '#D8D0C2', lineHeight: 1.4 }}>{rcNombre(reserva)} ya tiene tu lugar{reserva.tipo === 'rutina' ? ` los ${diasTexto(reserva.dias)}` : ''}. Te avisamos antes de cada viaje y lo encuentras siempre en Tus viajes.</p>
            </div>
          </div>
        ) : (
          <div className="fila" style={{ gap: 10 }}>
            <Icon name="calendar" size={24} color="#5FD3A6" weight="bold" />
            <h1 style={{ fontSize: 22 }}>{reserva.tipo === 'rutina' ? 'Tu ruta reservada' : 'Tu asiento reservado'}</h1>
          </div>
        )}
        <div className="ruta-card" style={{ gap: 0 }}>
          <div className="ruta-fila"><span className="punto desde" /><div style={{ flex: 1 }}><small>Sale {reserva.sale}</small><b>{reserva.de}</b></div></div>
          <span className="ruta-linea" />
          <div className="ruta-fila"><span className="punto hacia" /><div style={{ flex: 1 }}><small>Llega aprox. {reserva.llega}</small><b>{reserva.a}</b></div></div>
          <p className="fila" style={{ gap: 6, marginTop: 12, fontSize: 13, fontWeight: 700, color: '#5FD3A6' }}><Icon name="calendar" size={16} weight="bold" /> {reserva.tipo === 'rutina' ? `Cada semana, ${diasTexto(reserva.dias)}` : reserva.cuandoTexto} · L {reserva.aporte} por viaje</p>
        </div>
        <div className="item"><Avatar inicial={rc.inicial} color={rc.color} tam={40} /><div style={{ flex: 1 }}><b>{rc.nombre}</b><small>{rc.carro} · {rc.placa}</small></div><Estrellas valor={rc.estrellas} /></div>
        {reserva.bici && (
          <div className="item"><img src="/img/ubike.png" alt="" style={{ width: 30, height: 34, objectFit: 'contain' }} />
            <div style={{ flex: 1 }}><b>{reserva.regreso ? `UBike reservada en el ${reserva.bici}` : 'UBike reservada en el portón'}</b><small>{reserva.regreso ? 'Para que pedalees hasta el portón y subas al carro' : `Para que pedalees hasta el ${reserva.bici}`}</small></div>
            <button type="button" className="enlace" style={{ color: '#E2725B', fontSize: 13 }} onClick={() => { dispatch({ type: 'reservaMT', reserva: { ...reserva, bici: null } }); dispatch({ type: 'quitarReservaUB', id: 'mt-' + reserva.id }); }}>Cancelar</button></div>
        )}
        <div className="tarjeta" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center' }}>
          <p className="etiqueta" style={{ color: '#F2C060' }}>Código de abordaje</p>
          <ClavePanal clave={reserva.codigo} encendidas={ingresada} />
          <p className="muted" style={{ fontSize: 13, lineHeight: 1.4 }}>Al subir al carro, dicta este código a {rc.nombre.split(' ')[0]}. El viaje inicia cuando lo valida en su app.</p>
          <span className="estado-viaje">{ingresada ? 'Validando…' : 'Programado · aún no ha iniciado'}</span>
        </div>
        {reserva.ubike && !reserva.bici && !reserva.biciPreguntada && <PreguntaUBike reserva={reserva} onListo={(edif) => reservarUBikeMT(reserva, edif)} />}
        <div className="fila" style={{ gap: 10 }}>
          <button type="button" className="btn btn-linea" style={{ flex: 1, color: '#B3AA9B' }}><Icon name="chat" size={18} /> Mensaje</button>
          <button type="button" className="btn btn-verde" style={{ flex: 1.6 }} disabled={ingresada > 0} onClick={simularClave}>{ingresada > 0 ? 'Validando código…' : `Demo: ${rc.nombre.split(' ')[0]} valida el código`}</button>
        </div>
        <button type="button" className="enlace" style={{ alignSelf: 'center', color: '#E2725B' }} onClick={() => { dispatch({ type: 'quitarReservaMT', id: reserva.id }); otraVez(); }}>{reserva.tipo === 'rutina' ? 'Cancelar suscripción' : 'Cancelar reserva'}</button>
      </div>
    );
  }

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
      {biciViaje ? (
        <div style={{ background: '#F2C060', color: '#121212', borderRadius: 20, padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="fila" style={{ gap: 10 }}>
            <img src="/img/ubike.png" alt="" style={{ width: 32, height: 36, objectFit: 'contain' }} />
            <div>
              <p style={{ font: '800 17px/1.3 var(--titulo)' }}>Tu UBike te espera en el portón</p>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#3A352F', marginTop: 2 }}>Entra a UBike y escanea tu bici para seguir hasta el {biciViaje}.</p>
            </div>
          </div>
          <button type="button" className="btn btn-oscuro" onClick={irAUBike}><Icon name="bike" size={20} weight="bold" /> Entrar a UBike</button>
        </div>
      ) : (
        <>
          {aUNAH && (
            <div style={{ background: '#F2C060', color: '#121212', borderRadius: 20, padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="fila" style={{ gap: 10 }}>
                <img src="/img/ubike.png" alt="" style={{ width: 32, height: 36, objectFit: 'contain' }} />
                <p style={{ font: '700 17px/1.3 var(--titulo)' }}>Hay {ESTACIONES.find((e) => e.id === 'porton').bicis} bicis en el portón. ¿Sigues en UBike hasta tu edificio?</p>
              </div>
              <button type="button" className="btn btn-oscuro" onClick={irAUBike}>Tomar una bici</button>
            </div>
          )}
          <button type="button" className="btn btn-linea" onClick={otraVez}>Listo</button>
        </>
      )}
    </div>
  );

  return null;
}

/* ---------------- Socio: publica su viaje y acepta pasajeros ---------------- */
function VistaSocio({ setT, setViajando }) {
  const { estado, dispatch } = useStore();
  const lugar = estado.lugar || { id: 'unah', nombre: 'UNAH' };
  const [fase, setFase] = useState('publicar'); // publicar · solicitudes · clave · viajando · finalizado
  const [hora, setHora] = useState('07:00'); // hora de llegada al destino
  const [horaSalida, setHoraSalida] = useState('17:00'); // hora de salida del destino
  const [idaOn, setIdaOn] = useState(true);
  const [regresoOn, setRegresoOn] = useState(true);
  const [editando, setEditando] = useState('ida');
  const [asientos, setAsientos] = useState(3);
  const [aceptados, setAceptados] = useState([]);
  const [rechazados, setRechazados] = useState([]);
  const [repetir, setRepetir] = useState('hoy'); // hoy · dias
  const [diasPub, setDiasPub] = useState(['L', 'M', 'X', 'J', 'V']);
  const SEMANA = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const [claves, setClaves] = useState({});
  const CLAVES = { ana: '4821', luis: '7305' };
  const viaje = useViaje(() => { setFase('finalizado'); setViajando(false); dispatch({ type: 'uso', svc: 'muevetegus' }); });
  const validados = aceptados.filter((id) => claves[id] === CLAVES[id]);
  useAtras(() => {
    const previo = { solicitudes: 'publicar', clave: 'solicitudes' }[fase];
    if (previo) { setFase(previo); return true; }
    return fase === 'viajando';
  });
  const todosArriba = aceptados.length > 0 && validados.length === aceptados.length;
  useEffect(() => setT(viaje.t), [viaje.t]);
  const aporte = Math.round(135 / (asientos + 1) / 5) * 5;
  const ganancia = aporte * aceptados.length;

  if (fase === 'publicar') return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h1 style={{ fontSize: 24 }}>Publica tu viaje</h1>
      <div className="item" style={{ background: '#2A2622' }}><Icon name="route" size={22} color="#5FD3A6" /><div style={{ flex: 1 }}><b>{idaOn ? 'Col. Kennedy' : (lugar.corto || lugar.nombre)} {idaOn && regresoOn ? '⇄' : '→'} {idaOn ? (lugar.corto || lugar.nombre) : 'Col. Kennedy'}</b><small>{idaOn && regresoOn ? 'Ida y regreso' : idaOn ? 'Solo la ida' : 'Solo el regreso'}</small></div></div>
      <div className="tramo">
        <div className="segmento" style={{ maxWidth: 'none', background: '#1E1C19' }}>
          {[['ambos', 'Ida y regreso'], ['ida', 'Solo ida'], ['regreso', 'Solo regreso']].map(([id, n]) => {
            const on = id === 'ambos' ? idaOn && regresoOn : id === 'ida' ? idaOn && !regresoOn : !idaOn && regresoOn;
            return (
              <button key={id} type="button" className={on ? 'on' : ''} style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '9px 4px' }}
                onClick={() => { setIdaOn(id !== 'regreso'); setRegresoOn(id !== 'ida'); setEditando(id === 'regreso' ? 'regreso' : 'ida'); }}>
                <b style={{ fontSize: 13 }}>{n}</b>
              </button>
            );
          })}
        </div>
        <div className="fila" style={{ gap: 8 }}>
          {idaOn && (
            <button type="button" className={'hora-tramo' + (editando === 'ida' ? ' on' : '')} onClick={() => setEditando('ida')}>
              <small>Hora de llegada</small><b>{hora12(hora)}</b>
            </button>
          )}
          {regresoOn && (
            <button type="button" className={'hora-tramo' + (editando === 'regreso' || !idaOn ? ' on' : '')} onClick={() => setEditando('regreso')}>
              <small>Hora de salida</small><b>{hora12(horaSalida)}</b>
            </button>
          )}
        </div>
        {editando === 'regreso' || !idaOn
          ? <RuedaHora key="salida" valor={horaSalida} onCambio={setHoraSalida} />
          : <RuedaHora key="llegada" valor={hora} onCambio={setHora} />}
      </div>
      <div className="fila" style={{ gap: 12, flexWrap: "wrap", alignItems: "stretch" }}>
        <div className="campo" style={{ flex: 1 }}>
          <label>Asientos libres</label>
          <div className="fila" style={{ gap: 8, justifyContent: 'space-between', padding: '6px 8px', borderRadius: 14, border: '1px solid #2F2B26', background: '#1E1C19' }}>
            <button type="button" className="btn-icono" aria-label="Menos asientos" onClick={() => setAsientos((a) => Math.max(1, a - 1))}>−</button>
            <b style={{ font: '800 20px var(--titulo)' }}>{asientos}</b>
            <button type="button" className="btn-icono" aria-label="Más asientos" onClick={() => setAsientos((a) => Math.min(4, a + 1))}>+</button>
          </div>
        </div>
      </div>
      <div className="segmento" style={{ maxWidth: 'none' }}>
        {[['hoy', 'Solo hoy'], ['dias', 'Elegir días']].map(([id, n]) => (
          <button key={id} type="button" className={repetir === id ? 'on' : ''} onClick={() => setRepetir(id)} style={{ alignItems: 'center' }}><b style={{ fontSize: 14 }}>{n}</b></button>
        ))}
      </div>
      {repetir === 'dias' && (
        <div className="fila" style={{ gap: 6 }} aria-label="Días que haces este viaje">
          {SEMANA.map((d) => {
            const on = diasPub.includes(d);
            return <button key={d} type="button" className={'dia' + (on ? ' on' : '')} aria-pressed={on} onClick={() => setDiasPub((x) => (on ? x.filter((y) => y !== d) : SEMANA.filter((y) => x.includes(y) || y === d)))}>{d}</button>;
          })}
        </div>
      )}
      <p className="muted" style={{ fontSize: 13, lineHeight: 1.4 }}>Cada pasajero aporta L {aporte}: el costo real del viaje (L 135) dividido entre todos los que van, tú incluido.</p>
      <button type="button" className="btn btn-verde" disabled={repetir === 'dias' && !diasPub.length} onClick={() => setFase('solicitudes')}>{repetir === 'dias' ? 'Publicar ruta' : 'Publicar viaje'}</button>
      <SugerenciaEnApp />
      <Link to="/app/gana" className="item"><Icon name="coins" size={22} color="#5FD3A6" weight="bold" /><div style={{ flex: 1 }}><b>Tus ganancias</b><small>Lo que ganas, rendimiento y mantenimiento</small></div><Icon name="arrow" size={18} color="#8F877A" /></Link>
      <Link to="/app/beneficios" className="item"><Icon name="gift" size={22} color="#F2C060" weight="bold" /><div style={{ flex: 1 }}><b>Beneficios y promociones</b><small>Lo que has ganado y ofertas de aliados</small></div><Icon name="arrow" size={18} color="#8F877A" /></Link>
    </div>
  );

  if (fase === 'solicitudes') return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <p className="etiqueta" style={{ color: '#5FD3A6' }}>{repetir === 'dias' ? `Ruta publicada, ${diasTexto(diasPub)}` : 'Viaje de hoy publicado'}{idaOn ? ` · llegas ${hora12(hora)}` : ''}{regresoOn ? ` · sales ${hora12(horaSalida)}` : ''}</p>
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
      <h1 style={{ fontSize: 22 }}>Valida el código de abordaje</h1>
      <p className="muted" style={{ fontSize: 14, marginTop: -4, lineHeight: 1.4 }}>Cada pasajero te dicta su código al subir. Así confirmas que es la persona que reservó. El viaje empieza cuando todos están validados.</p>
      {PASAJEROS.filter((p) => aceptados.includes(p.id)).map((p) => {
        const ok = claves[p.id] === CLAVES[p.id];
        return (
          <div key={p.id} className="tarjeta" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 14, border: ok ? '1.5px solid #159A6C' : undefined }}>
            <div className="fila"><Avatar inicial={p.inicial} color={p.color} tam={34} /><b style={{ flex: 1 }}>{p.nombre}</b>{ok && <Icon name="check" size={22} color="#5FD3A6" weight="fill" />}</div>
            <label className="clave-entrada">
              <ClavePanal clave={(claves[p.id] || '').padEnd(4, '·')} encendidas={ok ? 4 : 0} tam={40} />
              <input inputMode="numeric" maxLength={4} aria-label={`Código de ${p.nombre}`} value={claves[p.id] || ''} onChange={(e) => setClaves((c) => ({ ...c, [p.id]: e.target.value.replace(/\D/g, '') }))} />
            </label>
            {!ok && <p className="muted" style={{ fontSize: 12 }}>Demo, su código es {CLAVES[p.id]}.</p>}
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
        <p className="muted">Llegaste a {idaOn ? (lugar.corto || lugar.nombre) : 'Col. Kennedy'} con {aceptados.length} {aceptados.length === 1 ? 'pasajero' : 'pasajeros'}</p>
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
