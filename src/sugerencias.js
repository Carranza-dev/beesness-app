import { SERVICIOS } from './data';
import { esSocio } from './store';

// Qué otra app de Beesness le conviene a la persona, según su cuenta y su lugar.
// Devuelve sugerencias ordenadas por prioridad, solo de apps que aún no tiene.
export function sugerencias(estado) {
  const tiene = (id) => estado.servicios.includes(id);
  const lugar = estado.lugar;
  const socio = esSocio(estado);
  const nombre = lugar?.corto || 'tu destino';
  const lista = [];
  if (!tiene('ubike') && lugar?.aliadoUBike) {
    lista.push({ app: 'ubike', motivo: `${nombre} es universidad aliada de UBike`, texto: 'Del portón a tu edificio en 6 minutos, sin costo para ti.' });
  }
  if (!tiene('mandategus') && socio) {
    lista.push({ app: 'mandategus', motivo: `Ya manejas hacia ${nombre}`, texto: 'Lleva paquetes en tu misma ruta y gana más sin desviarte.' });
  }
  if (!tiene('muevetegus')) {
    lista.push(socio
      ? { app: 'muevetegus', motivo: `Vas en carro a ${nombre}`, texto: 'Ofrece tus asientos libres y recupera lo de la gasolina.' }
      : { app: 'muevetegus', motivo: `Otras personas van a ${nombre}`, texto: 'Comparte viaje y paga solo tu parte del costo.' });
  }
  if (!tiene('mandategus') && !socio) {
    lista.push(lugar?.tipo === 'Universidad'
      ? { app: 'mandategus', motivo: 'Recibe tus compras en el campus', texto: 'Alguien que ya va para allá te lo lleva, con código de entrega.' }
      : { app: 'mandategus', motivo: `¿Tu trabajo recibe insumos cada día?`, texto: 'MandaTegus los trae con socios que ya pasan por ahí.' });
  }
  return lista.map((s) => ({ ...s, servicio: SERVICIOS[s.app] }));
}
