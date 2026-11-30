// Adónde va la persona al entrar: varios servicios → panal de hexágonos; uno → directo a ese servicio
export function destinoInicial(servicios, sig) {
  if (sig && sig !== '/app' && !sig.startsWith('/app/elegir')) return sig;
  if (servicios.length > 1) return '/app/inicio';
  return `/app/${servicios[0]}`;
}
