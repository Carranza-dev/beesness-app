// Datos de ejemplo de la demo. Coordenadas aproximadas de Ciudad Universitaria (UNAH),
// tomadas del mapa de fucain-web; el portón, el B2 y las rutas son ilustrativos y se editan aquí.

export const SERVICIOS = {
  muevetegus: { id: 'muevetegus', nombre: 'MueveTegus', color: '#159A6C', claro: '#5FD3A6', tinta: '#F5F1E8', lema: 'Viaje compartido', icono: 'car' },
  ubike: { id: 'ubike', nombre: 'UBike', color: '#F2C060', claro: '#F2C060', tinta: '#121212', lema: 'El campus es tuyo', icono: 'bike', logo: '/img/ubike.png' },
  mandategus: { id: 'mandategus', nombre: 'MandaTegus', color: '#E8765A', claro: '#F0937A', tinta: '#121212', lema: 'Tu ruta ya es una entrega', icono: 'package', logo: '/img/mandategus.png' },
};
export const ORDEN = ['muevetegus', 'ubike', 'mandategus'];

export const CENTRO_CU = [-87.1637, 14.0855];
export const LIMITES = [[-87.19, 14.06], [-87.14, 14.10]];

export const PORTON = { nombre: 'Portón principal', lngLat: [-87.1607, 14.0841] };
export const B2 = { nombre: 'Edificio B2', lngLat: [-87.1668, 14.0868] };

export const ESTACIONES = [
  { id: 'porton', nombre: 'Portón principal', lngLat: PORTON.lngLat, bicis: 6, candados: 10, alerta: null },
  { id: 'cise', nombre: 'Edificio CISE', lngLat: [-87.16538, 14.08446], bicis: 3, candados: 8, alerta: null },
  { id: 'c3', nombre: 'Edificio C3', lngLat: [-87.1652, 14.08648], bicis: 4, candados: 8, alerta: null },
  { id: '1847', nombre: 'Edificio 1847', lngLat: [-87.16472, 14.08571], bicis: 0, candados: 8, alerta: 'Sin bicis disponibles' },
  { id: 'b2', nombre: 'Edificio B2', lngLat: B2.lngLat, bicis: 2, candados: 8, alerta: null },
  { id: 'alma', nombre: 'Alma Máter', lngLat: [-87.16151, 14.08436], bicis: 5, candados: 10, alerta: 'Candado 4 sin señal' },
];

// Recorrido en bici del portón al B2
export const RUTA_CAMPUS = [
  PORTON.lngLat, [-87.1618, 14.0846], [-87.1631, 14.0850], [-87.1642, 14.0857], [-87.1650, 14.0861], [-87.1659, 14.0865], B2.lngLat,
];

// Viaje de MueveTegus de la colonia al portón
export const RUTA_VIAJE = [
  [-87.1478, 14.0712], [-87.1497, 14.0731], [-87.1522, 14.0752], [-87.1548, 14.0779], [-87.1569, 14.0803], [-87.1588, 14.0825], PORTON.lngLat,
];

// Envío de MandaTegus
export const RUTA_ENVIO = [
  [-87.1755, 14.0952], [-87.1729, 14.0931], [-87.1702, 14.0909], [-87.1680, 14.0889], [-87.1663, 14.0874], B2.lngLat,
];

export const ALIADOS = [
  { id: 'puma', marca: 'Puma', tipo: 'Gasolinera', beneficio: 'L 3 menos por galón', zona: 'Blvd. Suyapa', km: 1.2, lngLat: [-87.1580, 14.0815], icono: 'gas' },
  { id: 'texaco', marca: 'Texaco', tipo: 'Gasolinera', beneficio: 'Lavado a mitad de precio', zona: 'Los Próceres', km: 2.8, lngLat: [-87.1726, 14.0938], icono: 'gas' },
  { id: 'uno', marca: 'Uno', tipo: 'Gasolinera', beneficio: '5% en lubricantes', zona: 'Kennedy', km: 3.1, lngLat: [-87.1500, 14.0728], icono: 'gas' },
  { id: 'taller', marca: 'Taller aliado', tipo: 'Taller', beneficio: 'Revisión con 15% menos', zona: 'Col. Palmira', km: 2.4, lngLat: [-87.1700, 14.0903], icono: 'wrench' },
];

export const PREMIOS = [
  { id: 'viaje', titulo: 'Viaje compartido sin costo', costo: 1, servicio: 'muevetegus' },
  { id: 'puma', titulo: '10% en Puma', costo: 1, servicio: 'ubike', aliado: true },
  { id: 'ubike', titulo: 'Recorrido en UBike gratis', costo: 1, servicio: 'ubike' },
  { id: 'envio', titulo: 'Envío gratis con MandaTegus', costo: 2, servicio: 'mandategus' },
];

export const NIVELES = [
  { nombre: 'Larva', desde: 0, beneficio: 'Lo básico' },
  { nombre: 'Obrera', desde: 5, beneficio: 'Premio de bienvenida' },
  { nombre: 'Exploradora', desde: 20, beneficio: 'Prioridad en estaciones llenas' },
  { nombre: 'Guardiana', desde: 60, beneficio: 'Descuento fijo en MueveTegus' },
  { nombre: 'Reina', desde: 120, beneficio: 'Insignia dorada y premios de aliados' },
];

export const COLMENAS_GRUPALES = [
  { nombre: 'Ciencias Económicas', panales: 412 },
  { nombre: 'Ingeniería', panales: 340 },
  { nombre: 'Ciencias Médicas', panales: 290 },
  { nombre: 'Ciencias Sociales', panales: 233 },
  { nombre: 'Química y Farmacia', panales: 148 },
];

export const LLENADOS = [
  { fecha: '3 nov', galones: 8.4, km: 281, precio: 99.5 },
  { fecha: '11 nov', galones: 8.0, km: 270, precio: 98.9 },
  { fecha: '19 nov', galones: 8.6, km: 296, precio: 99.1 },
  { fecha: '27 nov', galones: 8.2, km: 279, precio: 98.7 },
];

export const MIEMBROS = [
  { nombre: 'Andrea Mejía', cuenta: '20211001234', tipo: 'Estudiante', estado: 'Verificado' },
  { nombre: 'Luis Fernando Zelaya', cuenta: '20191004567', tipo: 'Estudiante', estado: 'Pendiente' },
  { nombre: 'Karla Ponce', cuenta: 'EMP-0451', tipo: 'Empleado', estado: 'Verificado' },
  { nombre: 'José Antonio Rivera', cuenta: '20221009876', tipo: 'Estudiante', estado: 'Pendiente' },
  { nombre: 'María José Castro', cuenta: '20201002345', tipo: 'Estudiante', estado: 'Verificado' },
  { nombre: 'Daniel Turcios', cuenta: 'EMP-0388', tipo: 'Empleado', estado: 'Rechazado' },
];
