import { createContext, useContext, useEffect, useReducer } from 'react';
import { NIVELES } from './data';

// Todo el estado de la demo vive en el navegador (sin base de datos).
const CLAVE = 'beesness-demo-v4';
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const hoy = () => ymd(new Date());

// Los 7 días de esta semana, de lunes a domingo
export function semanaActual() {
  const d = new Date();
  const lunes = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => ymd(new Date(lunes.getFullYear(), lunes.getMonth(), lunes.getDate() + i)));
}
const semanaCompleta = (dias) => semanaActual().slice(0, 5).every((f) => dias.includes(f));

// Para la demo: ya usó Beesness los días de clase de esta semana anteriores a hoy
const diasPrevios = () => semanaActual().slice(0, 5).filter((f) => f < hoy());

export const ESTADO_INICIAL = {
  sesion: null,
  roles: {}, // por app: { muevetegus: 'usuario' | 'socio', mandategus: ... }
  bienvenidas: [], // apps cuya bienvenida ya se vio
  horario: { dias: ['L', 'M', 'X', 'J', 'V'], entrada: '07:00', salida: '17:00' }, // cuándo se mueve la persona
  reservasMT: [], // rutas y viajes reservados en MueveTegus
  reservasUB: [], // bicis reservadas en UBike
  lugar: null, // { id, nombre }
  servicios: ['muevetegus', 'ubike', 'mandategus'], // apps de Beesness instaladas en el teléfono
  abiertas: [], // apps donde ya se usó la cuenta HIVE
  racha: 12,
  dias: diasPrevios(),
  protectores: 1,
  panales: 2,
  ultimoUso: null,
  celebracion: null,
  canjes: [],
  avisoVisto: false,
  envios: [
    // Paquete que viene para la persona (lo recoge en un HoneySpot con su llave de acceso)
    { codigo: 'MT-4821', tipo: 'recibo', descripcion: 'Zapatos deportivos', origen: 'Tienda en Col. Palmira', destino: 'HoneySpot Plaza central', honeyspot: 'hs-unah-plaza', estado: 'En camino', hora: '12:30 p. m.', progreso: 0.55, clave: '7392', casillero: 14 },
    // Paquete que la persona envió
    { codigo: 'MT-3310', tipo: 'envio', descripcion: 'Libro de cálculo', para: 'Ana López', origen: 'Tu casa, Col. Kennedy', destino: 'HoneySpot Lobby Metrópolis', honeyspot: 'hs-metropolis-lobby', estado: 'En camino', hora: '2:15 p. m.', progreso: 0.4, clave: '5160', casillero: 8 },
  ],

};

// Cada vez que se abre la demo empieza como la primera vez. Solo dentro del teléfono de la
// página de presentación se conserva lo hecho al cambiar de app (el marco se recarga).
function cargar() {
  try {
    if (window.self === window.top) {
      localStorage.removeItem(CLAVE);
      return { ...ESTADO_INICIAL, dias: diasPrevios() };
    }
    const raw = localStorage.getItem(CLAVE);
    return raw ? { ...ESTADO_INICIAL, ...JSON.parse(raw), celebracion: null } : ESTADO_INICIAL;
  } catch {
    return ESTADO_INICIAL;
  }
}

function reducir(s, a) {
  switch (a.type) {
    case 'login':
      return { ...s, sesion: { nombre: a.nombre || 'Isaac', verificado: true } };
    case 'logout':
      return { ...s, sesion: null, roles: {}, lugar: null, abiertas: [] };
    case 'cuenta':
      return { ...s, lugar: a.lugar ?? s.lugar };
    case 'rolApp':
      return { ...s, roles: { ...s.roles, [a.svc]: a.rol } };
    case 'rolTodas':
      return { ...s, roles: { muevetegus: a.rol, mandategus: a.rol } };
    case 'horario':
      return { ...s, horario: { ...s.horario, ...a.horario } };
    case 'reservaMT':
      return { ...s, reservasMT: [a.reserva, ...s.reservasMT.filter((r) => r.id !== a.reserva.id)] };
    case 'reservaUB':
      return { ...s, reservasUB: [a.reserva, ...s.reservasUB] };
    case 'quitarReservaUB':
      return { ...s, reservasUB: s.reservasUB.filter((r) => r.id !== a.id) };
    case 'quitarReservaMT':
      return { ...s, reservasMT: s.reservasMT.filter((r) => r.id !== a.id) };
    case 'bienvenida':
      return s.bienvenidas.includes(a.svc) ? s : { ...s, bienvenidas: [...s.bienvenidas, a.svc] };
    case 'instalar':
      return s.servicios.includes(a.svc) ? s : { ...s, servicios: [...s.servicios, a.svc] };
    case 'abrir':
      return s.abiertas.includes(a.svc) ? s : { ...s, abiertas: [...s.abiertas, a.svc] };
    case 'servicios':
      return { ...s, servicios: a.lista };
    case 'toggleServicio': {
      const tiene = s.servicios.includes(a.id);
      const lista = tiene ? s.servicios.filter((x) => x !== a.id) : [...s.servicios, a.id];
      return { ...s, servicios: lista.length ? lista : s.servicios };
    }
    case 'uso': {
      // Funciona como la racha de Duolingo: el primer uso del día la extiende.
      const conectado = !!a.conectado;
      const protectores = s.protectores + (conectado ? 1 : 0);
      const base = { ...s, protectores, ultimoUso: { svc: a.svc, t: Date.now() } };
      const de = s.ultimoUso?.svc || 'muevetegus';
      if (s.dias.includes(hoy())) {
        return { ...base, celebracion: conectado ? { tipo: 'combinado', de, a: a.svc } : null };
      }
      const dias = [...s.dias, hoy()].slice(-60);
      const completa = semanaCompleta(dias) && !semanaCompleta(s.dias);
      return {
        ...base,
        dias,
        racha: s.racha + 1,
        panales: s.panales + (completa ? 1 : 0),
        celebracion: { tipo: 'racha', antes: s.racha, ahora: s.racha + 1, semana: completa, protector: conectado, de, a: a.svc },
      };
    }
    case 'canjear':
      if (s.panales < a.premio.costo) return s;
      return { ...s, panales: s.panales - a.premio.costo, canjes: [{ ...a.premio, t: Date.now() }, ...s.canjes] };
    case 'envioEstado':
      return { ...s, envios: s.envios.map((e) => (e.codigo === a.codigo ? { ...e, estado: a.estado, progreso: a.estado === 'Listo para recoger' ? 1 : e.progreso } : e)) };
    case 'recogido':
      return { ...s, envios: s.envios.map((e) => (e.codigo === a.codigo ? { ...e, estado: 'Entregado' } : e)) };
    case 'envio':
      return { ...s, envios: [a.envio, ...s.envios] };
    case 'avisoVisto':
      return { ...s, avisoVisto: true };
    case 'cerrarCelebracion':
      return { ...s, celebracion: null };
    case 'reiniciar':
      return { ...ESTADO_INICIAL, dias: diasPrevios() };
    default:
      return s;
  }
}

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [estado, dispatch] = useReducer(reducir, undefined, cargar);
  useEffect(() => {
    try {
      const { celebracion, ...guardable } = estado;
      localStorage.setItem(CLAVE, JSON.stringify(guardable));
    } catch { /* navegador sin almacenamiento: la demo sigue funcionando */ }
  }, [estado]);
  return <Ctx.Provider value={{ estado, dispatch }}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);

export const rolEn = (estado, svc) => estado.roles?.[svc] || 'usuario';
export const esSocio = (estado) => Object.values(estado.roles || {}).includes('socio');

export const rachaHoy = (estado) => estado.dias.includes(hoy());

// "Larva", "Abeja obrera", "Abeja exploradora"…
export const nombreNivel = (n) => (!n || n === 'Larva' ? 'Larva' : `Abeja ${n.toLowerCase()}`);
// Beneficio como frase dentro de un texto: solo la primera letra en minúscula
export const enFrase = (t) => (t ? t.charAt(0).toLowerCase() + t.slice(1) : '');

export function nivelDe(racha) {
  let actual = NIVELES[0];
  for (const n of NIVELES) if (racha >= n.desde) actual = n;
  const i = NIVELES.indexOf(actual);
  const siguiente = NIVELES[i + 1] || null;
  const progreso = siguiente ? (racha - actual.desde) / (siguiente.desde - actual.desde) : 1;
  return { actual, siguiente, progreso, faltan: siguiente ? siguiente.desde - racha : 0 };
}
