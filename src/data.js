// Datos de ejemplo de la demo. Coordenadas aproximadas de Ciudad Universitaria (UNAH),
// tomadas del mapa de fucain-web; el portón, el B2 y las rutas son ilustrativos y se editan aquí.

export const SERVICIOS = {
  muevetegus: { id: 'muevetegus', nombre: 'MueveTegus', color: '#159A6C', claro: '#5FD3A6', tinta: '#F5F1E8', lema: 'Viaje compartido', icono: 'car', marca: '/img/muevetegus-marca.svg' },
  ubike: { id: 'ubike', nombre: 'UBike', color: '#F2C060', claro: '#F2C060', tinta: '#121212', lema: 'El campus es tuyo', icono: 'bike', logo: '/img/ubike.png' },
  mandategus: { id: 'mandategus', nombre: 'MandaTegus', color: '#3B7DD8', claro: '#8DB8F2', tinta: '#F5F1E8', lema: 'Tu ruta ya es una entrega', icono: 'package' },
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

// Premios por tipo de cuenta y por servicio; no se mezclan. UBike es para quien pedalea, sin importar la cuenta.
export const PREMIOS = [
  { id: 'viaje', rol: 'usuario', titulo: 'Viaje compartido sin costo', costo: 1, servicio: 'muevetegus' },
  { id: 'ubike', rol: 'todos', titulo: 'Reserva prioritaria de bici por una semana', costo: 1, servicio: 'ubike' },
  { id: 'pedal', rol: 'todos', titulo: 'Ajuste de bici gratis en Bicicletería El Pedal', costo: 1, servicio: 'ubike', aliado: true },
  { id: 'envio', rol: 'usuario', titulo: 'Envío gratis con MandaTegus', costo: 2, servicio: 'mandategus' },
  { id: 'puma', rol: 'socio', titulo: '10% en combustible Puma', costo: 1, servicio: 'muevetegus', aliado: true },
  { id: 'aceite', rol: 'socio', titulo: 'Cambio de aceite con 20% menos', costo: 2, servicio: 'muevetegus', aliado: true },
  { id: 'comision', rol: 'socio', titulo: 'Un día sin comisión en tus entregas', costo: 1, servicio: 'mandategus' },
  { id: 'bono', rol: 'socio', titulo: 'Bono de L 100 al completar 10 entregas', costo: 2, servicio: 'mandategus' },
];

export const NIVELES = [
  { nombre: 'Larva', desde: 0, usuario: 'Acceso a todas las apps', socio: 'Permiso para llevar paquetes de hasta L 500' },
  { nombre: 'Obrera', desde: 5, usuario: 'Premio de bienvenida', socio: 'Bono de bienvenida de L 100' },
  { nombre: 'Exploradora', desde: 20, usuario: 'Prioridad en estaciones llenas', socio: 'Prioridad en las búsquedas de pasajeros' },
  { nombre: 'Guardiana', desde: 60, usuario: '10% fijo en viajes compartidos', socio: 'Comisión reducida y paquetes de hasta L 3,000' },
  { nombre: 'Reina', desde: 120, usuario: 'Envíos gratis y premios de aliados', socio: 'Combustible con descuento en todos los aliados' },
];

// Cada app pregunta lo suyo: no hay un tipo de cuenta general
export const APP_ROLES = {
  muevetegus: {
    pregunta: '¿Cómo vas a usar MueveTegus?',
    usuario: { nombre: 'Pasajero', frase: 'Busco quién me lleve', detalle: 'Encuentra conductores verificados que van a tu mismo destino y paga solo tu parte.', icono: 'user' },
    socio: { nombre: 'Conductor', frase: 'Tengo carro y ofrezco asientos', detalle: 'Publica tu viaje, elige a tus pasajeros y recupera lo de la gasolina.', icono: 'car' },
  },
  mandategus: {
    pregunta: '¿Cómo vas a usar MandaTegus?',
    usuario: { nombre: 'Envío y recibo', frase: 'Mando o recibo paquetes', detalle: 'Para personas y negocios, incluidas las entregas diarias de tu empresa.', icono: 'package' },
    socio: { nombre: 'Repartidor', frase: 'Llevo paquetes en mi ruta', detalle: 'Acepta paquetes que van hacia donde ya vas y gana por cada entrega.', icono: 'nav' },
  },
};

// Bienvenida de cada app y cómo se presenta a las demás de la familia
export const PRESENTACION = {
  muevetegus: { titulo: 'Viaja compartido a tu U o tu trabajo', puntos: ['Conductores verificados con HIVE', 'Pagas solo tu parte del costo real', 'Te deja en el portón y sigues en UBike'] },
  ubike: { titulo: 'Bicis para moverte dentro del campus', puntos: ['Escanea el QR y la bici se libera', 'Déjala anclada en cualquier estación', 'Sin costo en universidades aliadas'] },
  mandategus: { titulo: 'Envíos con gente que ya va hacia allá', puntos: ['Foto del paquete en cada entrega', 'Tú eliges quién lo lleva', 'Lo recoges en un HoneySpot con tu llave'] },
};

// Patrocinadores: negocios aliados que pagan por aparecer (nombres ilustrativos, sin acuerdos firmados)
export const PATROCINADORES = [
  { id: 'llantera', marca: 'Llantera La Económica', oferta: 'Rotación y balanceo gratis al comprar tus llantas', imagen: 'llanta', fondo: ['#3A352F', '#121212'], apps: ['muevetegus', 'mandategus'], para: 'todos' },
  { id: 'taller', marca: 'Taller Hermanos Mejía', oferta: 'Diagnóstico por computadora sin costo para socios', imagen: 'taller', fondo: ['#2E4A7A', '#121C33'], apps: ['muevetegus', 'mandategus'], para: 'todos' },
  { id: 'yonker', marca: 'Yonker El Repuesto', oferta: 'Repuestos usados con 30 días de garantía', imagen: 'motor', fondo: ['#6B4A1E', '#2B1C0C'], apps: ['muevetegus', 'mandategus'], para: 'todos' },
  { id: 'lubricentro', marca: 'Lubricentro Kennedy', oferta: 'Cambio de aceite y filtro desde L 650', imagen: 'aceite', fondo: ['#8E6A12', '#3A2A08'], apps: ['muevetegus', 'mandategus'], para: 'todos' },
  { id: 'autolavado', marca: 'Autolavado Burbujas', oferta: 'Lavado completo a mitad de precio los martes', imagen: 'lavado', fondo: ['#1D5E8E', '#0B2438'], apps: ['muevetegus', 'mandategus'], para: 'todos' },
  { id: 'puma', marca: 'Puma', oferta: 'L 3 menos por galón con tu cuenta Beesness', imagen: 'gasolina', fondo: ['#0F5F45', '#08261C'], apps: ['muevetegus', 'mandategus'], para: 'todos' },
  { id: 'pedal', marca: 'Bicicletería El Pedal', oferta: 'Ajuste de frenos y cambios gratis el primer mes', imagen: 'bici', fondo: ['#8E6A12', '#3A2A08'], apps: ['ubike'], para: 'todos' },
  { id: 'ruedalibre', marca: 'Taller Rueda Libre', oferta: 'Repuestos de bici con 15% menos para estudiantes', imagen: 'caja', fondo: ['#3A352F', '#121212'], apps: ['ubike'], para: 'todos' },
];

// Lugares que se pueden buscar (coordenadas aproximadas, ilustrativas). aliadoUBike: tiene estaciones de UBike.
export const LUGARES = [
  { id: 'unah', nombre: 'UNAH, Ciudad Universitaria', corto: 'UNAH', direccion: 'Blvd. Suyapa, Tegucigalpa', tipo: 'Universidad', lngLat: [-87.1637, 14.0855], aliadoUBike: true },
  { id: 'unitec', nombre: 'UNITEC Tegucigalpa', corto: 'UNITEC', direccion: 'Col. Jardines de Toncontín', tipo: 'Universidad', lngLat: [-87.1755, 14.0600] },
  { id: 'unicah', nombre: 'UNICAH, Campus San José', corto: 'UNICAH', direccion: 'Col. Kennedy', tipo: 'Universidad', lngLat: [-87.1520, 14.0705] },
  { id: 'upnfm', nombre: 'Universidad Pedagógica (UPNFM)', corto: 'UPNFM', direccion: 'Col. El Dorado', tipo: 'Universidad', lngLat: [-87.1990, 14.0905] },
  { id: 'ceutec', nombre: 'CEUTEC Tegucigalpa', corto: 'CEUTEC', direccion: 'Col. Jardines de Toncontín', tipo: 'Universidad', lngLat: [-87.1770, 14.0615] },
  { id: 'metropolis', nombre: 'Torre Metrópolis', corto: 'Torre Metrópolis', direccion: 'Blvd. Suyapa', tipo: 'Oficinas', lngLat: [-87.1865, 14.0868] },
  { id: 'multiplaza', nombre: 'Mall Multiplaza', corto: 'Multiplaza', direccion: 'Blvd. Juan Pablo II', tipo: 'Centro comercial', lngLat: [-87.1985, 14.0815] },
  { id: 'citymall', nombre: 'City Mall', corto: 'City Mall', direccion: 'Blvd. del Norte', tipo: 'Centro comercial', lngLat: [-87.2050, 14.0720] },
  { id: 'atlantida', nombre: 'Banco Atlántida, oficinas centrales', corto: 'Banco Atlántida', direccion: 'Plaza Bancatlán, Blvd. Centroamérica', tipo: 'Oficinas', lngLat: [-87.1925, 14.0950] },
  { id: 'hospital', nombre: 'Hospital Escuela', corto: 'Hospital Escuela', direccion: 'Blvd. Suyapa', tipo: 'Hospital', lngLat: [-87.1985, 14.0975] },
  { id: 'estadio', nombre: 'Estadio Nacional Chelato Uclés', corto: 'Estadio Nacional', direccion: 'Barrio Morazán', tipo: 'Estadio', lngLat: [-87.2065, 14.0995] },
  { id: 'kennedy', nombre: 'Col. Kennedy', corto: 'Col. Kennedy', direccion: 'Tegucigalpa', tipo: 'Colonia', lngLat: [-87.1478, 14.0712] },
];

export const EDIFICIOS = ['B2', 'CISE', 'C3', '1847', 'Alma Máter'];

// Socios que manejan; la hora es relativa a la que pide la persona (minutos)
export const CONDUCTORES = [
  { id: 'carlos', nombre: 'Carlos Mejía', inicial: 'C', color: '#159A6C', carrera: 'Ingeniería Civil · UNAH', carro: 'Toyota Yaris gris', placa: 'HDA ••41', estrellas: 4.9, viajes: 212, desde: 'Col. Kennedy', difMin: -10, asientos: 3, aporte: 45, nivel: 'Guardiana', notas: ['Puntual', 'Música baja', 'Aire acondicionado'] },
  { id: 'daniela', nombre: 'Daniela Flores', inicial: 'D', color: '#8FB0EA', carrera: 'Medicina · UNAH', carro: 'Honda Fit azul', placa: 'HCB ••07', estrellas: 4.8, viajes: 96, desde: 'Col. Miraflores', difMin: 0, asientos: 2, aporte: 40, nivel: 'Exploradora', notas: ['Conversadora', 'No fumar'] },
  { id: 'jose', nombre: 'José Andrés Pineda', inicial: 'J', color: '#F2C060', carrera: 'Administración · UNAH', carro: 'Kia Rio blanco', placa: 'HBR ••92', estrellas: 5.0, viajes: 341, desde: 'Res. Plaza', difMin: 12, asientos: 1, aporte: 50, nivel: 'Reina', notas: ['Puntual', 'Silencioso'] },
  { id: 'mariela', nombre: 'Mariela Cruz', inicial: 'M', color: '#3B7DD8', carrera: 'Empleada · Registro UNAH', carro: 'Hyundai Accent rojo', placa: 'HDF ••58', estrellas: 4.7, viajes: 58, desde: 'Col. Kennedy', difMin: 25, asientos: 2, aporte: 45, nivel: 'Obrera', notas: ['Música suave'] },
];

// Pasajeros que piden asiento al socio
export const PASAJEROS = [
  { id: 'ana', nombre: 'Ana López', inicial: 'A', color: '#8FB0EA', carrera: 'Enfermería · UNAH', estrellas: 4.9, viajes: 34, sube: 'Col. Kennedy, frente a la iglesia' },
  { id: 'luis', nombre: 'Luis Rivera', inicial: 'L', color: '#5FD3A6', carrera: 'Derecho · UNAH', estrellas: 4.8, viajes: 21, sube: 'Blvd. Kennedy, parada de buses' },
];

// Socios que pueden recoger un paquete en la ruta
export const MENSAJEROS = [
  { id: 'kevin', nombre: 'Kevin Osorio', inicial: 'K', color: '#3B7DD8', vehiculo: 'Moto Honda', estrellas: 4.9, entregas: 188, recoge: 'en 12 min', llega: '1:10 p. m.', nivel: 'Guardiana', limite: 3000 },
  { id: 'sofia', nombre: 'Sofía Ramos', inicial: 'S', color: '#8DB8F2', vehiculo: 'Toyota Corolla', estrellas: 4.8, entregas: 74, recoge: 'en 20 min', llega: '1:25 p. m.', nivel: 'Exploradora', limite: 2000 },
  { id: 'jose', nombre: 'José Andrés Pineda', inicial: 'J', color: '#5E9BEA', vehiculo: 'Kia Rio', estrellas: 5.0, entregas: 129, recoge: 'en 35 min', llega: '1:50 p. m.', nivel: 'Reina', limite: 100000 },
];

// HoneySpots: casilleros inteligentes en puntos céntricos, dos por lugar (ubicaciones ilustrativas)
export const HONEYSPOTS = [
  { id: 'hs-unah-plaza', lugar: 'unah', nombre: 'HoneySpot Plaza central', zona: 'UNAH, plaza central del campus', horario: '6:00 a. m. a 9:00 p. m.', libres: 9, total: 24, lngLat: [-87.1637, 14.0855] },
  { id: 'hs-unah-porton', lugar: 'unah', nombre: 'HoneySpot Portón principal', zona: 'UNAH, entrada por Blvd. Suyapa', horario: 'Abierto 24 horas', libres: 4, total: 16, lngLat: [-87.1607, 14.0841] },
  { id: 'hs-metropolis-lobby', lugar: 'metropolis', nombre: 'HoneySpot Lobby Metrópolis', zona: 'Torre Metrópolis, lobby principal', horario: '7:00 a. m. a 8:00 p. m.', libres: 12, total: 30, lngLat: [-87.1865, 14.0868] },
  { id: 'hs-metropolis-parqueo', lugar: 'metropolis', nombre: 'HoneySpot Parqueo Metrópolis', zona: 'Torre Metrópolis, entrada del parqueo', horario: 'Abierto 24 horas', libres: 7, total: 20, lngLat: [-87.1860, 14.0862] },
  { id: 'hs-kennedy-centro', lugar: 'kennedy', nombre: 'HoneySpot Centro Kennedy', zona: 'Col. Kennedy, Blvd. Kennedy', horario: 'Abierto 24 horas', libres: 6, total: 20, lngLat: [-87.1478, 14.0712] },
  { id: 'hs-kennedy-mercado', lugar: 'kennedy', nombre: 'HoneySpot Mercado Kennedy', zona: 'Col. Kennedy, junto al mercado', horario: '6:00 a. m. a 7:00 p. m.', libres: 3, total: 16, lngLat: [-87.1490, 14.0725] },
];

// Los dos HoneySpots de un lugar; si el lugar no tiene, se proponen en su entrada y en su zona central
export function honeyspotsDe(lugar) {
  const propios = HONEYSPOTS.filter((h) => h.lugar === lugar?.id);
  if (propios.length || !lugar) return propios;
  return [
    { id: `hs-${lugar.id}-entrada`, lugar: lugar.id, nombre: `HoneySpot Entrada ${lugar.corto}`, zona: `${lugar.corto}, entrada principal`, horario: '7:00 a. m. a 9:00 p. m.', libres: 8, total: 20, lngLat: lugar.lngLat },
    { id: `hs-${lugar.id}-centro`, lugar: lugar.id, nombre: `HoneySpot Centro ${lugar.corto}`, zona: `${lugar.corto}, zona central`, horario: 'Abierto 24 horas', libres: 5, total: 16, lngLat: lugar.lngLat },
  ];
}

// Entregas diarias para empresas (MandaTegus Empresas)
export const RUTINAS = [
  { id: 'r1', empresa: 'Comedor Universitario', que: 'Pan y tortillas', proveedor: 'Panadería Lucy, Col. Kennedy', hora: '6:30 a. m.', dias: 'L a V', socio: 'Kevin Osorio', estado: 'Entregado hoy 6:24' },
  { id: 'r2', empresa: 'Farmacia Simán, Blvd. Suyapa', que: 'Reposición de medicamentos', proveedor: 'Droguería en Col. Palmira', hora: '8:00 a. m.', dias: 'L, X, V', socio: 'Sofía Ramos', estado: 'En camino' },
  { id: 'r3', empresa: 'Rectoría UNAH', que: 'Correspondencia interna', proveedor: 'Facultades del campus', hora: '10:00 a. m.', dias: 'L a V', socio: 'Ruta del campus en UBike', estado: 'Programada' },
  { id: 'r4', empresa: 'Cafetería del B2', que: 'Leche, frutas y verduras', proveedor: 'Mercado Zonal Belén', hora: '6:00 a. m.', dias: 'L a S', socio: 'José Andrés Pineda', estado: 'Entregado hoy 5:51' },
];

export const COLMENAS_GRUPALES = [
  { nombre: 'Ciencias Económicas', panales: 412 },
  { nombre: 'Ingeniería', panales: 340 },
  { nombre: 'Ciencias Médicas', panales: 290 },
  { nombre: 'Ciencias Sociales', panales: 233 },
  { nombre: 'Química y Farmacia', panales: 148 },
];

// Precios oficiales del galón en Tegucigalpa (Secretaría de Energía, vigentes desde cada lunes).
// En la app real se descargan solos cada lunes; aquí van las tablas publicadas.
export const PRECIOS_GALON = [
  { desde: '2026-11-02', super: 152.22, regular: 137.23, diesel: 153.53 },
  { desde: '2026-11-16', super: 142.91, regular: 128.05, diesel: 153.53 },
];
export const COMBUSTIBLES = { regular: 'Regular', super: 'Súper', diesel: 'Diésel' };
// Tabla vigente en una fecha (YYYY-MM-DD): la última publicada antes o ese mismo lunes
export function tablaVigente(fecha = new Date().toISOString().slice(0, 10)) {
  return [...PRECIOS_GALON].reverse().find((t) => t.desde <= fecha) || PRECIOS_GALON[0];
}

// Llenados del socio: el precio de cada uno sale de la tabla oficial de esa semana
export const LLENADOS = [
  { fecha: '2026-11-03', galones: 8.4, km: 281 },
  { fecha: '2026-11-07', galones: 8.0, km: 270 },
  { fecha: '2026-11-17', galones: 8.6, km: 296 },
  { fecha: '2026-11-21', galones: 8.2, km: 279 },
];

export const MIEMBROS = [
  { nombre: 'Andrea Mejía', cuenta: '20211001234', tipo: 'Estudiante', estado: 'Verificado' },
  { nombre: 'Luis Fernando Zelaya', cuenta: '20191004567', tipo: 'Estudiante', estado: 'Pendiente' },
  { nombre: 'Karla Ponce', cuenta: 'EMP-0451', tipo: 'Empleado', estado: 'Verificado' },
  { nombre: 'José Antonio Rivera', cuenta: '20221009876', tipo: 'Estudiante', estado: 'Pendiente' },
  { nombre: 'María José Castro', cuenta: '20201002345', tipo: 'Estudiante', estado: 'Verificado' },
  { nombre: 'Daniel Turcios', cuenta: 'EMP-0388', tipo: 'Empleado', estado: 'Rechazado' },
];
