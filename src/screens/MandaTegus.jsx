import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { RUTA_ENVIO, SERVICIOS } from '../data';
import Mapa from '../components/Mapa';
import { BotonesMapa, LogoServicio, PinMovil, PinPunto } from '../components/Comunes';
import Icon from '../components/Icon';

const PEDIDOS_RUTA = [
  { id: 'p1', negocio: 'Dulces Doña Tere', de: 'Col. Palmira', a: 'UNAH, Edificio C3', pago: 'L 35' },
  { id: 'p2', negocio: 'Tienda Kaxa', de: 'Los Próceres', a: 'UNAH, Edificio B2', pago: 'L 40' },
];

export default function MandaTegus() {
  const { estado, dispatch } = useStore();
  const [vista, setVista] = useState('seguir'); // seguir · enviar · ruta
  const [form, setForm] = useState({ descripcion: '', destino: 'UNAH, Edificio B2', tamano: 'Pequeño' });
  const [creado, setCreado] = useState(null);
  const [aceptados, setAceptados] = useState([]);
  const envio = estado.envios[0];
  const [t, setT] = useState(envio?.progreso ?? 0.5);

  useEffect(() => {
    const id = setInterval(() => setT((v) => (v >= 0.98 ? 0.3 : v + 0.01)), 400);
    return () => clearInterval(id);
  }, []);

  const marcadores = useMemo(() => [
    { id: 'tienda', lngLat: RUTA_ENVIO[0], nodo: <PinPunto color="#F5F1E8" />, etiqueta: 'Tienda' },
    { id: 'destino', lngLat: RUTA_ENVIO[RUTA_ENVIO.length - 1], nodo: <PinPunto color="#E8765A" />, etiqueta: 'Destino' },
  ], []);
  const movil = useMemo(() => ({ clave: 'paquete', nodo: <PinMovil icono="package" color={SERVICIOS.mandategus.color} tinta="#121212" /> }), []);

  const publicar = (e) => {
    e.preventDefault();
    const codigo = 'MT-' + Math.floor(1000 + Math.random() * 9000);
    const nuevo = { codigo, descripcion: form.descripcion || 'Paquete', origen: 'Tu negocio', destino: form.destino, estado: 'Buscando conductor en ruta', hora: '3:15 p. m.', progreso: 0.05, clave: String(Math.floor(1000 + Math.random() * 9000)) };
    dispatch({ type: 'envio', envio: nuevo });
    dispatch({ type: 'uso', svc: 'mandategus' });
    setCreado(nuevo);
  };
  const aceptar = (p) => {
    setAceptados((a) => [...a, p.id]);
    dispatch({ type: 'uso', svc: 'mandategus' });
  };

  const tabs = [['seguir', 'Seguir'], ['enviar', 'Enviar'], ['ruta', 'En mi ruta']];

  return (
    <div className="pantalla" style={{ padding: 0, gap: 0 }}>
      <div style={{ position: 'relative' }}>
        <Mapa centro={[-87.170, 14.091]} zoom={15} encuadre={RUTA_ENVIO} ruta={RUTA_ENVIO} progreso={t} movil={movil} colorRuta={SERVICIOS.mandategus.color} marcadores={marcadores} altura={300} />
        <div style={{ position: 'absolute', left: 14, right: 14, top: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="fila" style={{ gap: 8, padding: '6px 14px 6px 6px', borderRadius: 999, background: 'rgba(18,18,18,.88)' }}>
            <LogoServicio id="mandategus" tam={30} />
            <b style={{ font: '700 17px var(--titulo)' }}>MandaTegus</b>
          </div>
          <BotonesMapa />
        </div>
      </div>

      <div className="hoja">
        <div className="agarre" />
        <div role="tablist" className="fila" style={{ gap: 6, background: '#121212', padding: 4, borderRadius: 14 }}>
          {tabs.map(([id, txt]) => (
            <button key={id} role="tab" aria-selected={vista === id} type="button" onClick={() => { setVista(id); setCreado(null); }}
              style={{ flex: 1, padding: '10px 6px', borderRadius: 11, border: 0, background: vista === id ? '#E8765A' : 'transparent', color: vista === id ? '#121212' : '#B3AA9B', font: '800 14px var(--texto)' }}>{txt}</button>
          ))}
        </div>

        {vista === 'seguir' && envio && (
          <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <p className="etiqueta" style={{ color: '#F0937A' }}>{envio.codigo} · {envio.estado}</p>
              <h1 style={{ fontSize: 22, marginTop: 6 }}>{envio.descripcion}</h1>
              <p className="muted" style={{ marginTop: 4 }}>{envio.origen} → {envio.destino} · llega a las {envio.hora}</p>
            </div>
            <div className="tarjeta fila" style={{ justifyContent: 'space-between' }}>
              <div><p className="muted" style={{ fontSize: 13 }}>Código de entrega</p><b style={{ font: '800 28px var(--titulo)', letterSpacing: '.2em' }}>{envio.clave}</b></div>
              <p className="muted" style={{ fontSize: 13, maxWidth: 150, textAlign: 'right' }}>Dáselo al conductor al recibir</p>
            </div>
            <Link to={`/envio/${envio.codigo}`} className="btn btn-linea" style={{ color: '#F0937A' }} target="_blank"><Icon name="pin" size={20} /> Enlace de seguimiento para el cliente</Link>
            {estado.envios.length > 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {estado.envios.slice(1, 4).map((e) => (
                  <div key={e.codigo} className="item"><Icon name="package" size={20} color="#F0937A" /><div style={{ flex: 1 }}><b>{e.descripcion}</b><small>{e.codigo} · {e.estado}</small></div></div>
                ))}
              </div>
            )}
          </div>
        )}

        {vista === 'enviar' && !creado && (
          <form onSubmit={publicar} className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="campo"><label htmlFor="desc">¿Qué envías?</label><input id="desc" placeholder="Ej. Zapatos talla 40" value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} /></div>
            <div className="campo"><label htmlFor="dest">Destino</label><input id="dest" value={form.destino} onChange={(e) => setForm({ ...form, destino: e.target.value })} /></div>
            <div className="campo"><label htmlFor="tam">Tamaño</label><select id="tam" value={form.tamano} onChange={(e) => setForm({ ...form, tamano: e.target.value })}><option>Pequeño</option><option>Mediano</option><option>Grande</option></select></div>
            <div className="tarjeta fila" style={{ justifyContent: 'space-between', padding: 12 }}><span className="muted">Costo del envío</span><b style={{ font: '800 20px var(--titulo)' }}>L 40</b></div>
            <button type="submit" className="btn btn-coral"><Icon name="package" size={20} weight="bold" /> Publicar envío</button>
          </form>
        )}

        {vista === 'enviar' && creado && (
          <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="fila"><Icon name="check" size={26} color="#F0937A" weight="fill" /><h1 style={{ fontSize: 22 }}>Envío publicado</h1></div>
            <p className="muted">Buscamos un conductor verificado que ya vaya hacia {creado.destino}. Código {creado.codigo}, clave de entrega {creado.clave}.</p>
            <Link to={`/envio/${creado.codigo}`} className="btn btn-coral" target="_blank">Ver enlace para el cliente</Link>
          </div>
        )}

        {vista === 'ruta' && (
          <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <p className="muted" style={{ fontSize: 14 }}>Envíos que coinciden con tu viaje de MueveTegus de hoy. Ganas sin desviarte.</p>
            {PEDIDOS_RUTA.map((p) => {
              const ok = aceptados.includes(p.id);
              return (
                <div key={p.id} className="item" style={{ alignItems: 'flex-start' }}>
                  <Icon name="store" size={22} color="#F0937A" />
                  <div style={{ flex: 1 }}><b>{p.negocio}</b><small>{p.de} → {p.a}</small></div>
                  <button type="button" className="btn" disabled={ok} onClick={() => aceptar(p)} style={{ padding: '8px 12px', fontSize: 14, background: ok ? '#2A2622' : '#E8765A', color: ok ? '#B3AA9B' : '#121212' }}>{ok ? 'Aceptado' : `+${p.pago}`}</button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
