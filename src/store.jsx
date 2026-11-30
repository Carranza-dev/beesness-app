import { createContext, useContext, useEffect, useReducer } from 'react';
import { NIVELES } from './data';

// Todo el estado de la demo vive en el navegador (sin base de datos).
const CLAVE = 'beesness-demo-v1';
const hoy = () => new Date().toISOString().slice(0, 10);

export const ESTADO_INICIAL = {
  sesion: null,
  servicios: [],
  racha: 12,
  diaRacha: null,
  celdas: [{ svc: 'muevetegus' }, { svc: 'ubike', dorada: true }, { svc: 'mandategus' }],
  panales: 2,
  ultimoUso: null,
  celebracion: null,
  canjes: [],
  avisoVisto: false,
  envios: [
    { codigo: 'MT-4821', descripcion: 'Zapatos deportivos', origen: 'Tienda en Col. Palmira', destino: 'UNAH, Edificio B2', estado: 'En camino', hora: '12:30 p. m.', progreso: 0.55, clave: '7392' },
  ],
};

function cargar() {
  try {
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
      return { ...s, sesion: null };
    case 'servicios':
      return { ...s, servicios: a.lista };
    case 'toggleServicio': {
      const tiene = s.servicios.includes(a.id);
      const lista = tiene ? s.servicios.filter((x) => x !== a.id) : [...s.servicios, a.id];
      return { ...s, servicios: lista.length ? lista : s.servicios };
    }
    case 'uso': {
      const dorada = !!a.conectado;
      let celdas = [...s.celdas, { svc: a.svc, dorada }];
      let panales = s.panales;
      let celebracion = dorada ? { tipo: 'vuelo', de: s.ultimoUso?.svc || 'muevetegus', a: a.svc } : null;
      if (celdas.length >= 6) {
        panales += 1;
        celdas = [];
        celebracion = { tipo: 'panal', vuelo: dorada };
      }
      const nuevoDia = s.diaRacha !== hoy();
      return {
        ...s,
        celdas,
        panales,
        celebracion,
        racha: nuevoDia ? s.racha + 1 : s.racha,
        diaRacha: hoy(),
        ultimoUso: { svc: a.svc, t: Date.now() },
      };
    }
    case 'canjear':
      if (s.panales < a.premio.costo) return s;
      return { ...s, panales: s.panales - a.premio.costo, canjes: [{ ...a.premio, t: Date.now() }, ...s.canjes] };
    case 'envio':
      return { ...s, envios: [a.envio, ...s.envios] };
    case 'avisoVisto':
      return { ...s, avisoVisto: true };
    case 'cerrarCelebracion':
      return { ...s, celebracion: null };
    case 'reiniciar':
      return { ...ESTADO_INICIAL };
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

export function nivelDe(racha) {
  let actual = NIVELES[0];
  for (const n of NIVELES) if (racha >= n.desde) actual = n;
  const i = NIVELES.indexOf(actual);
  const siguiente = NIVELES[i + 1] || null;
  const progreso = siguiente ? (racha - actual.desde) / (siguiente.desde - actual.desde) : 1;
  return { actual, siguiente, progreso, faltan: siguiente ? siguiente.desde - racha : 0 };
}
