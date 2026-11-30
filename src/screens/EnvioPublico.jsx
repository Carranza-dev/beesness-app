import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useStore } from '../store';
import { RUTA_ENVIO, SERVICIOS } from '../data';
import Mapa from '../components/Mapa';
import { PinMovil, PinPunto } from '../components/Comunes';

// Página que recibe el cliente de MandaTegus: no necesita la app
export default function EnvioPublico() {
  const { codigo } = useParams();
  const { estado } = useStore();
  const envio = estado.envios.find((e) => e.codigo === codigo) || { codigo, descripcion: 'Tu pedido', destino: 'UNAH, Edificio B2', hora: '12:30 p. m.', estado: 'En camino', progreso: 0.5 };
  const [t, setT] = useState(envio.progreso || 0.5);
  useEffect(() => {
    const id = setInterval(() => setT((v) => Math.min(0.97, v + 0.006)), 400);
    return () => clearInterval(id);
  }, []);
  const marcadores = useMemo(() => [
    { id: 'o', lngLat: RUTA_ENVIO[0], nodo: <PinPunto color="#F5F1E8" /> },
    { id: 'd', lngLat: RUTA_ENVIO[RUTA_ENVIO.length - 1], nodo: <PinPunto color="#E0912B" /> },
  ], []);
  const movil = useMemo(() => ({ clave: 'p', nodo: <PinMovil icono="package" color={SERVICIOS.mandategus.color} tinta="#121212" /> }), []);

  return (
    <div style={{ minHeight: '100%', background: '#121212', display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: 520, display: 'flex', flexDirection: 'column' }}>
        <div className="fila" style={{ padding: 18, gap: 10 }}>
          <img src="/img/mandategus.png" alt="" style={{ width: 40, height: 44, objectFit: 'contain' }} />
          <div><b style={{ font: '700 18px var(--titulo)' }}>MandaTegus</b><p className="muted" style={{ fontSize: 13 }}>Seguimiento de tu pedido</p></div>
        </div>
        <Mapa centro={[-87.170, 14.091]} zoom={15} encuadre={RUTA_ENVIO} ruta={RUTA_ENVIO} progreso={t} movil={movil} colorRuta={SERVICIOS.mandategus.color} marcadores={marcadores} altura={340} />
        <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p className="etiqueta" style={{ color: '#F0AE4E' }}>{envio.codigo} · {envio.estado}</p>
          <h1 style={{ fontSize: 26 }}>{envio.descripcion}</h1>
          <p className="muted">Llega a {envio.destino} cerca de las {envio.hora}. Lo lleva un conductor verificado que ya iba en esa ruta.</p>
          <div style={{ height: 8, borderRadius: 4, background: '#3A352F', overflow: 'hidden' }}><div style={{ width: `${t * 100}%`, height: '100%', background: '#E0912B' }} /></div>
          <p className="muted" style={{ fontSize: 13 }}>Al recibir, dale al conductor el código de entrega que te mandó la tienda.</p>
        </div>
      </div>
    </div>
  );
}
