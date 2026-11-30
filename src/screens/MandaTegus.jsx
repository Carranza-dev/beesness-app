import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { nivelDe, useStore, rolEn, nombreNivel } from '../store';
import { HONEYSPOTS, LUGARES, MENSAJEROS, RUTA_ENVIO, SERVICIOS, honeyspotsDe } from '../data';
import BuscarLugar from '../components/BuscarLugar';
import Mapa from '../components/Mapa';
import { Avatar, BotonesMapa, Estrellas, PinMovil, PinPunto, SugerenciaEnApp, EncabezadoApp, Casillero, SelloSecureBike, PasosSeguridad, useAtras } from '../components/Comunes';
import Icon from '../components/Icon';

const CORAL = SERVICIOS.mandategus.color;
const CORAL_CLARO = SERVICIOS.mandategus.claro;

const PEDIDOS_RUTA = [
  { id: 'p1', negocio: 'Dulces Doña Tere', que: 'Caja de pasteles', de: 'Col. Palmira', pago: 35, valor: 450, honeyspot: 'hs-unah-plaza', casillero: 11 },
  { id: 'p2', negocio: 'Tienda Kaxa', que: 'Audífonos', de: 'Los Próceres', pago: 40, valor: 900, honeyspot: 'hs-unah-porton', casillero: 17 },
];

const ahora = () => new Date().toLocaleTimeString('es-HN', { hour: 'numeric', minute: '2-digit' });

// Foto del producto (simulada): obligatoria al enviar, al recoger y al entregar
function Foto({ tomada, onTomar, texto, etiqueta = 'Toma una foto del producto' }) {
  const [flash, setFlash] = useState(false);
  const tomar = () => { setFlash(true); setTimeout(() => { setFlash(false); onTomar(ahora()); }, 450); };
  if (tomada) return (
    <div className="foto-tomada aparecer">
      <div className="foto-img"><Icon name="package" size={40} color="#F5F1E8" weight="duotone" /><span>{texto || 'Paquete'}</span></div>
      <div style={{ flex: 1 }}><b style={{ display: 'block' }}>Foto guardada</b><small className="muted">{tomada} · queda en el historial del envío</small></div>
      <Icon name="check" size={22} color="#5FD3A6" weight="fill" />
    </div>
  );
  return (
    <button type="button" className={'foto-vacia' + (flash ? ' flash' : '')} onClick={tomar}>
      <Icon name="camera" size={30} color={CORAL_CLARO} weight="bold" />
      <b>{etiqueta}</b>
      <small className="muted">Obligatoria. Sirve de prueba de cómo estaba el paquete.</small>
    </button>
  );
}

export default function MandaTegus() {
  const { estado } = useStore();
  const socio = rolEn(estado, 'mandategus') === 'socio';
  const [t, setT] = useState(0.5);
  useEffect(() => {
    const id = setInterval(() => setT((v) => (v >= 0.98 ? 0.3 : v + 0.01)), 400);
    return () => clearInterval(id);
  }, []);
  const marcadores = useMemo(() => [
    { id: 'tienda', lngLat: RUTA_ENVIO[0], nodo: <PinPunto color="#F5F1E8" />, etiqueta: 'Origen' },
    { id: 'destino', lngLat: RUTA_ENVIO[RUTA_ENVIO.length - 1], nodo: <PinPunto color={CORAL} />, etiqueta: 'Destino' },
  ], []);
  const movil = useMemo(() => ({ clave: 'paquete', nodo: <PinMovil icono="package" color={CORAL} tinta="#F5F1E8" /> }), []);

  return (
    <div className="pantalla" style={{ padding: 0, gap: 0 }}>
      <div style={{ position: 'relative' }}>
        <Mapa centro={[-87.170, 14.091]} zoom={15} encuadre={RUTA_ENVIO} ruta={RUTA_ENVIO} progreso={t} movil={movil} colorRuta={CORAL} marcadores={marcadores} altura={250} />
        <div style={{ position: 'absolute', left: 14, right: 14, top: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <EncabezadoApp app="mandategus" />
          <BotonesMapa />
        </div>
      </div>
      <div className="hoja">
        <div className="agarre" />
        {socio ? <VistaSocio /> : <VistaUsuario />}
      </div>
    </div>
  );
}

function Pestanas({ tabs, vista, setVista }) {
  return (
    <div role="tablist" className="fila" style={{ gap: 6, background: '#121212', padding: 4, borderRadius: 14 }}>
      {tabs.map(([id, txt]) => (
        <button key={id} role="tab" aria-selected={vista === id} type="button" onClick={() => setVista(id)} className="pestana"
          style={{ background: vista === id ? CORAL : 'transparent', color: vista === id ? '#F5F1E8' : '#B3AA9B' }}>{txt}</button>
      ))}
    </div>
  );
}

function Protecciones() {
  return (
    <div className="tarjeta" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 14 }}>
      <p className="fila" style={{ gap: 8, fontWeight: 800 }}><Icon name="shield" size={20} color={CORAL_CLARO} weight="fill" /> Tu paquete está protegido</p>
      {['Foto al enviar, al recoger y al entregar', 'Solo quien recibe puede abrir el casillero, con su llave de acceso', 'El pago al socio se libera hasta la entrega', 'Socios verificados con HIVE y con límite de valor por nivel', 'Casilleros HoneySpot con la seguridad de SecureBike'].map((x) => (
        <p key={x} className="fila muted" style={{ gap: 8, fontSize: 13 }}><Icon name="checkSolo" size={14} color="#5FD3A6" weight="bold" /> {x}</p>
      ))}
    </div>
  );
}

/* ---------------- Usuario: enviar, recibir y seguir ---------------- */
function VistaUsuario() {
  const [vista, setVista] = useState('enviar'); // enviar · recibir · seguir
  return (
    <>
      <Pestanas tabs={[['enviar', 'Enviar'], ['recibir', 'Recibir'], ['seguir', 'Seguir']]} vista={vista} setVista={setVista} />
      {vista === 'enviar' && <Enviar irASeguir={() => setVista('seguir')} />}
      {vista === 'recibir' && <Recibir />}
      {vista === 'seguir' && <Seguir />}
    </>
  );
}

// Fila de la ruta del paquete: dónde lo recoge el repartidor y a qué HoneySpot lo lleva
function FilaRuta({ etiqueta, valor, sub, onCambiar, punto }) {
  return (
    <button type="button" className="ruta-fila" onClick={onCambiar} style={{ padding: '4px 0' }}>
      <span className={'punto ' + punto} style={punto === 'hacia' ? { background: CORAL } : null} />
      <div style={{ flex: 1, minWidth: 0 }}><small>{etiqueta}</small><b style={{ display: 'block' }}>{valor}</b>{sub && <small style={{ fontWeight: 600 }}>{sub}</small>}</div>
      <span className="enlace" style={{ color: CORAL_CLARO, fontSize: 13 }}>Cambiar</span>
    </button>
  );
}

function Enviar({ irASeguir }) {
  const { estado, dispatch } = useStore();
  const [paso, setPaso] = useState('datos'); // datos · recoge · destino · quien · perfil · listo
  const [form, setForm] = useState({ descripcion: '', para: '', valor: '600' });
  const [foto, setFoto] = useState(null);
  const [recoge, setRecoge] = useState({ nombre: 'Tu casa', corto: 'Col. Kennedy', direccion: 'Tu dirección guardada' });
  const [lugarDestino, setLugarDestino] = useState(LUGARES.find((l) => l.id === 'unah'));
  const [spot, setSpot] = useState('hs-unah-plaza');
  const [elegido, setElegido] = useState(null);
  const [creado, setCreado] = useState(null);
  const [abrirSpots, setAbrirSpots] = useState(false);
  const spots = honeyspotsDe(lugarDestino);
  const hs = spots.find((h) => h.id === spot) || spots[0];
  const valor = Number(form.valor) || 0;
  const m = MENSAJEROS.find((x) => x.id === elegido);

  const confirmar = () => {
    const codigo = 'MT-' + Math.floor(1000 + Math.random() * 9000);
    const nuevo = { codigo, tipo: 'envio', descripcion: form.descripcion || 'Paquete', para: form.para || 'Quien recibe', origen: `${recoge.nombre}, ${recoge.corto}`, destino: hs.nombre, honeyspot: hs.id, estado: `${m.nombre.split(' ')[0]} va a recogerlo`, hora: m.llega, progreso: 0.05, clave: String(Math.floor(1000 + Math.random() * 9000)), casillero: 10 + Math.floor(Math.random() * 12), foto };
    dispatch({ type: 'envio', envio: nuevo });
    dispatch({ type: 'uso', svc: 'mandategus' });
    setCreado(nuevo);
    setPaso('listo');
  };
  useAtras(() => {
    const previo = { recoge: 'datos', destino: 'datos', quien: 'datos', perfil: 'quien', listo: 'datos' }[paso];
    if (previo) { setPaso(previo); return true; }
    return false;
  });
  const volver = (p) => <button type="button" className="fila" onClick={() => setPaso(p)} style={{ background: 'none', border: 0, color: '#B3AA9B', padding: 0, gap: 6, fontWeight: 700 }}><Icon name="back" size={16} weight="bold" /> Atrás</button>;

  if (paso === 'recoge') return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {volver('datos')}
      <h1 style={{ fontSize: 22 }}>¿Dónde lo recoge el repartidor?</h1>
      <BuscarLugar placeholder="Dirección, negocio o colonia" color={CORAL} textoConfirmar="Recoger aquí" sugeridos={['kennedy', 'metropolis', 'multiplaza', 'unah']} onElegir={(l) => { setRecoge({ nombre: l.corto, corto: l.direccion, direccion: l.direccion }); setPaso('datos'); }} />
    </div>
  );

  if (paso === 'destino') return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {volver('datos')}
      <h1 style={{ fontSize: 22 }}>¿A dónde va el paquete?</h1>
      <p className="muted" style={{ fontSize: 14, marginTop: -4 }}>El repartidor lo deja en el HoneySpot de ese lugar.</p>
      <BuscarLugar placeholder="Universidad, oficina o colonia" color={CORAL} textoConfirmar="Enviar aquí" onElegir={(l) => { setLugarDestino(l); setSpot(honeyspotsDe(l)[0].id); setPaso('datos'); }} />
    </div>
  );

  if (paso === 'datos') return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="campo"><label htmlFor="desc">¿Qué envías?</label><input id="desc" placeholder="Ej. Zapatos talla 40" value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} /></div>
      <div className="fila" style={{ gap: 10 }}>
        <div className="campo" style={{ flex: 1.6, minWidth: 0 }}><label htmlFor="para">¿Para quién?</label><input id="para" placeholder="Nombre de quien recibe" value={form.para} onChange={(e) => setForm({ ...form, para: e.target.value })} /></div>
        <div className="campo" style={{ flex: 1, minWidth: 0 }}><label htmlFor="valor">Valor (L)</label><input id="valor" inputMode="numeric" value={form.valor} onChange={(e) => setForm({ ...form, valor: e.target.value.replace(/\D/g, '') })} /></div>
      </div>
      <div className="ruta-card">
        <FilaRuta punto="desde" etiqueta="El repartidor lo recoge en" valor={`${recoge.nombre} · ${recoge.corto}`} onCambiar={() => setPaso('recoge')} />
        <span className="ruta-linea" />
        <FilaRuta punto="hacia" etiqueta="Destino" valor={lugarDestino.nombre} onCambiar={() => setPaso('destino')} />
      </div>
      <div className={'selector' + (abrirSpots ? ' abierto' : '')}>
        <button type="button" className="selector-actual" onClick={() => setAbrirSpots((v) => !v)} aria-expanded={abrirSpots}>
          <span className="selector-icono"><Icon name="caja" size={20} color="#F5F1E8" weight="bold" /></span>
          <span style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
            <small>¿En qué HoneySpot lo deja?</small>
            <b>{hs.nombre}</b>
            <small className="muted">{hs.zona} · {hs.libres} casilleros libres</small>
          </span>
          <Icon name="caret" size={20} color={CORAL_CLARO} weight="bold" />
        </button>
        {abrirSpots && (
          <div className="selector-lista" role="listbox" aria-label="HoneySpots">
            {spots.map((h) => (
              <button key={h.id} type="button" role="option" aria-selected={h.id === hs.id} className={'selector-op' + (h.id === hs.id ? ' on' : '')} onClick={() => { setSpot(h.id); setAbrirSpots(false); }}>
                <span style={{ flex: 1, minWidth: 0, textAlign: 'left' }}><b>{h.nombre}</b><small>{h.zona}</small><small>{h.horario} · {h.libres} de {h.total} libres</small></span>
                {h.id === hs.id && <Icon name="check" size={20} color={CORAL_CLARO} weight="fill" />}
              </button>
            ))}
          </div>
        )}
      </div>
      <Foto tomada={foto} onTomar={setFoto} texto={form.descripcion} />
      <button type="button" className="btn btn-coral" disabled={!foto} onClick={() => setPaso('quien')}><Icon name="users" size={20} weight="bold" /> Ver quién puede llevarlo</button>
    </div>
  );

  if (paso === 'quien') return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {volver('datos')}
      <h1 style={{ fontSize: 22 }}>Repartidores que pasan por ahí</h1>
      <p className="muted" style={{ fontSize: 14, marginTop: -4 }}>Pasan por {recoge.corto} y van hacia {lugarDestino.corto}. Solo aparecen quienes pueden llevar un paquete de L {valor.toLocaleString('es-HN')}.</p>
      {MENSAJEROS.map((x) => {
        const puede = x.limite >= valor;
        return (
          <button key={x.id} type="button" className="item" disabled={!puede} onClick={() => { setElegido(x.id); setPaso('perfil'); }} style={{ alignItems: 'flex-start', opacity: puede ? 1 : 0.45 }}>
            <Avatar inicial={x.inicial} color={x.color} tam={42} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="fila" style={{ justifyContent: 'space-between', gap: 8 }}><b>{x.nombre}</b><Estrellas valor={x.estrellas} /></div>
              <small style={{ display: 'block' }}>{x.vehiculo} · {x.entregas} entregas · nivel {nombreNivel(x.nivel)}</small>
              <small style={{ display: 'block', marginTop: 4, fontWeight: 700, color: puede ? CORAL_CLARO : '#8F877A' }}>{puede ? `Recoge ${x.recoge} · en el HoneySpot ${x.llega}` : `Su nivel le permite hasta L ${x.limite.toLocaleString('es-HN')}`}</small>
            </div>
          </button>
        );
      })}
    </div>
  );

  if (paso === 'perfil' && m) return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {volver('quien')}
      <div className="fila" style={{ gap: 14 }}>
        <Avatar inicial={m.inicial} color={m.color} tam={64} />
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: 22 }}>{m.nombre}</h1>
          <p className="fila" style={{ gap: 6, marginTop: 6, color: '#5FD3A6', fontWeight: 700, fontSize: 13 }}><Icon name="shield" size={16} weight="bold" /> Verificado con HIVE · nivel {nombreNivel(m.nivel)}</p>
        </div>
      </div>
      <div className="tarjeta" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8, textAlign: 'center', padding: 12 }}>
        <div><b style={{ font: '800 20px var(--titulo)' }}>{m.estrellas.toFixed(1)}</b><p className="muted" style={{ fontSize: 12 }}>calificación</p></div>
        <div><b style={{ font: '800 20px var(--titulo)' }}>{m.entregas}</b><p className="muted" style={{ fontSize: 12 }}>entregas</p></div>
        <div><b style={{ font: '800 20px var(--titulo)' }}>L 40</b><p className="muted" style={{ fontSize: 12 }}>costo</p></div>
      </div>
      <div className="item" style={{ background: '#2A2622' }}><Icon name="route" size={22} color={CORAL_CLARO} /><div style={{ flex: 1 }}><b>Recoge {m.recoge} en {recoge.corto}</b><small>Lo deja en el {hs.nombre} a las {m.llega}</small></div></div>
      <button type="button" className="btn btn-coral" onClick={confirmar}>Elegir a {m.nombre.split(' ')[0]}</button>
    </div>
  );

  if (paso === 'listo' && creado && m) return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="fila"><Icon name="check" size={26} color={CORAL_CLARO} weight="fill" /><h1 style={{ fontSize: 22 }}>Envío confirmado</h1></div>
      <div className="ruta-card">
        <div className="ruta-fila"><span className="punto desde" /><div><small>{m.nombre.split(' ')[0]} lo recoge {m.recoge}</small><b>{creado.origen}</b></div></div>
        <span className="ruta-linea" />
        <div className="ruta-fila"><span className="punto hacia" style={{ background: CORAL }} /><div><small>Lo deja a las {m.llega}</small><b>{creado.destino}</b></div></div>
      </div>
      <p className="muted" style={{ fontSize: 14, lineHeight: 1.45 }}>Cuando el paquete quede en el casillero, {creado.para} recibe en su app una <b style={{ color: '#F5F1E8' }}>llave de acceso</b> que solo funciona con su cuenta HIVE. Nadie más puede abrirlo.</p>
      <button type="button" className="btn btn-coral" onClick={irASeguir}>Seguir el envío</button>
    </div>
  );
  return null;
}

// Paquetes que vienen para la persona
function Recibir() {
  const { estado, dispatch } = useStore();
  const lista = estado.envios.filter((e) => e.tipo === 'recibo');
  const [abierto, setAbierto] = useState(null); // código del envío que se está retirando
  const [paso, setPaso] = useState(0); // 0 nada · 1 validando · 2 abierto · 3 retirado · 4 cerrado
  // Los sensores del casillero detectan solos cuando se saca el paquete y se cierra la puerta
  const retirar = (e) => {
    setAbierto(e.codigo); setPaso(1);
    setTimeout(() => setPaso(2), 1200);
    setTimeout(() => setPaso(3), 3600);
    setTimeout(() => { setPaso(4); dispatch({ type: 'recogido', codigo: e.codigo }); }, 4800);
  };
  return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {!lista.length && <p className="muted">No tienes paquetes por recibir.</p>}
      {lista.map((e) => {
        const hs = HONEYSPOTS.find((h) => h.id === e.honeyspot);
        const listo = e.estado === 'Listo para recoger';
        const esteAbierto = abierto === e.codigo;
        if (e.estado === 'Entregado' && !esteAbierto) return (
          <div key={e.codigo} className="item"><Icon name="check" size={22} color="#5FD3A6" weight="fill" /><div style={{ flex: 1 }}><b>{e.descripcion}</b><small>Retirado del {hs?.nombre}</small></div></div>
        );
        return (
          <div key={e.codigo} className={listo ? 'honeyspot' : 'tarjeta'} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="fila" style={{ alignItems: 'flex-start' }}>
              <div className="hex" style={{ width: 42, height: 48, flex: 'none', background: listo ? CORAL : '#2A2622', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="package" size={22} color={listo ? '#F5F1E8' : CORAL_CLARO} weight="bold" /></div>
              <div style={{ flex: 1 }}>
                <p className="etiqueta" style={{ color: CORAL_CLARO }}>{listo ? 'Listo para recoger' : 'En camino'}</p>
                <b style={{ display: 'block', fontSize: 17, marginTop: 2 }}>{e.descripcion}</b>
                <small className="muted">{hs?.nombre} · {hs?.zona}</small>
              </div>
            </div>

            {!listo && !esteAbierto && (
              <>
                <p className="muted" style={{ fontSize: 13 }}>Lo dejan cerca de las {e.hora}. Te avisamos y te llega tu llave de acceso en cuanto quede en el casillero.</p>
                <button type="button" className="btn btn-linea" style={{ color: CORAL_CLARO, padding: 11 }} onClick={() => dispatch({ type: 'envioEstado', codigo: e.codigo, estado: 'Listo para recoger' })}>Demo: el repartidor lo deja en el HoneySpot</button>
              </>
            )}

            {listo && !esteAbierto && (
              <>
                <div className="llave">
                  <Icon name="key" size={26} color={CORAL_CLARO} weight="fill" />
                  <div style={{ flex: 1 }}><b style={{ display: 'block' }}>Tu llave de acceso está lista</b><small className="muted">Casillero {e.casillero} · válida 48 horas · solo con tu cuenta HIVE</small></div>
                </div>
                <button type="button" className="btn btn-coral" onClick={() => retirar(e)}><Icon name="unlock" size={20} weight="bold" /> Abrir casillero {e.casillero}</button>
                <p className="muted" style={{ fontSize: 12, textAlign: 'center' }}>Acércate al HoneySpot y toca el botón. Si no tienes señal, usa el código de respaldo {e.clave}.</p>
              </>
            )}

            {esteAbierto && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
                <SelloSecureBike />
                <Casillero numero={e.casillero} abierto={paso === 2 || paso === 3} color={CORAL} />
                <PasosSeguridad hechos={paso === 1 ? 0 : paso === 2 ? 2 : paso === 3 ? 3 : 4} pasos={['SecureBike validó tu llave de acceso', `Cerradura del casillero ${e.casillero} abierta`, 'El sensor de presencia detectó que sacaste el paquete', 'El sensor de puerta confirmó el cierre']} />
                {paso < 4 && <div className="esperando" style={{ alignSelf: 'stretch' }}><span className="punto-vivo" style={{ background: CORAL_CLARO }} /><span>{paso === 2 ? 'Saca tu paquete y cierra la puerta' : paso === 3 ? 'Cierra la puerta del casillero' : 'Abriendo tu casillero…'}</span></div>}
                {paso === 4 && <p className="fila" style={{ gap: 8, fontWeight: 800, color: '#5FD3A6' }}><Icon name="check" size={20} weight="fill" /> Paquete recogido. No tienes que confirmar nada.</p>}
                {paso === 4 && <button type="button" className="btn btn-coral" style={{ width: '100%' }} onClick={() => { setAbierto(null); setPaso(0); }}>Listo</button>}
              </div>
            )}
          </div>
        );
      })}
      <SugerenciaEnApp />
    </div>
  );
}

// Paquetes que la persona envió
function Seguir() {
  const { estado } = useStore();
  const lista = estado.envios.filter((e) => e.tipo === 'envio');
  return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {!lista.length && <p className="muted">Todavía no has enviado paquetes.</p>}
      {lista.map((e) => (
        <div key={e.codigo} className="tarjeta" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="fila" style={{ justifyContent: 'space-between' }}>
            <p className="etiqueta" style={{ color: CORAL_CLARO }}>{e.codigo} · {e.estado}</p>
          </div>
          <b style={{ fontSize: 17 }}>{e.descripcion} para {e.para}</b>
          <div className="ruta-card" style={{ padding: '10px 12px' }}>
            <div className="ruta-fila"><span className="punto desde" /><b style={{ fontSize: 14 }}>{e.origen}</b></div>
            <span className="ruta-linea" style={{ height: 10 }} />
            <div className="ruta-fila"><span className="punto hacia" style={{ background: CORAL }} /><b style={{ fontSize: 14 }}>{e.destino}</b></div>
          </div>
          <div style={{ height: 6, borderRadius: 3, background: '#3A352F', overflow: 'hidden' }}><div style={{ width: `${Math.round((e.progreso || 0.1) * 100)}%`, height: '100%', background: CORAL }} /></div>
          <p className="muted" style={{ fontSize: 13 }}>Llega al HoneySpot cerca de las {e.hora}. {e.para} recibirá su llave de acceso en su app.</p>
          <Link to={`/envio/${e.codigo}`} className="enlace" style={{ color: CORAL_CLARO }} target="_blank">Enlace de seguimiento para {e.para}</Link>
        </div>
      ))}
      <Protecciones />
    </div>
  );
}

/* ---------------- Repartidor: recoge en su ruta y deja en el HoneySpot ---------------- */
function VistaSocio() {
  const { estado, dispatch } = useStore();
  const [estados, setEstados] = useState({}); // id → aceptado · recogido · casillero · cerrando · entregado
  const [fotos, setFotos] = useState({});
  const [pasoCierre, setPasoCierre] = useState(0);
  const limite = { Larva: 500, Obrera: 1000, Exploradora: 2000, Guardiana: 3000, Reina: 100000 }[nivelDe(estado.racha).actual.nombre];
  const fijar = (id, e) => setEstados((s) => ({ ...s, [id]: e }));
  // Al escanear se abre el casillero; los sensores detectan el paquete y el cierre sin que el repartidor confirme
  const depositar = (p) => {
    fijar(p.id, 'casillero');
    setTimeout(() => { fijar(p.id, 'cerrando'); setPasoCierre(0); }, 3200);
    [1, 2, 3].forEach((n) => setTimeout(() => setPasoCierre(n), 3200 + n * 650));
    setTimeout(() => { fijar(p.id, 'entregado'); dispatch({ type: 'uso', svc: 'mandategus' }); }, 3200 + 2500);
  };

  return (
    <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <h1 style={{ fontSize: 22 }}>Paquetes en tu ruta</h1>
      <p className="muted" style={{ fontSize: 14, marginTop: -4 }}>Los recoges donde te indican y los dejas en un HoneySpot. Como socio en nivel {nombreNivel(nivelDe(estado.racha).actual.nombre)} puedes llevar paquetes de hasta L {limite.toLocaleString('es-HN')}.</p>
      {PEDIDOS_RUTA.map((p) => {
        const e = estados[p.id];
        const hs = HONEYSPOTS.find((h) => h.id === p.honeyspot);
        const puede = p.valor <= limite;
        return (
          <div key={p.id} className="tarjeta" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 14, opacity: puede ? 1 : 0.5 }}>
            <div className="fila" style={{ alignItems: 'flex-start' }}>
              <Icon name="store" size={22} color={CORAL_CLARO} />
              <div style={{ flex: 1 }}><b>{p.negocio} · {p.que}</b><p className="muted" style={{ fontSize: 13 }}>Recoge en {p.de} → {hs.nombre} · valor L {p.valor.toLocaleString('es-HN')}</p></div>
              <b style={{ color: '#5FD3A6' }}>+L {p.pago}</b>
            </div>
            {!puede && <p className="muted" style={{ fontSize: 13 }}>Sube de nivel en tu racha para llevar paquetes de este valor.</p>}
            {puede && !e && <button type="button" className="btn btn-coral" style={{ padding: 11 }} onClick={() => fijar(p.id, 'aceptado')}>Aceptar</button>}
            {e === 'aceptado' && (
              <>
                <p style={{ fontSize: 13, fontWeight: 700 }}>Al recogerlo en {p.de}, toma una foto. La comparamos con la del remitente.</p>
                <Foto tomada={fotos[p.id]} onTomar={(h) => { setFotos((f) => ({ ...f, [p.id]: h })); setTimeout(() => fijar(p.id, 'recogido'), 900); }} texto={p.que} etiqueta="Foto al recoger" />
              </>
            )}
            {e === 'recogido' && (
              <>
                <p className="fila" style={{ gap: 6, fontSize: 13, color: '#5FD3A6', fontWeight: 700 }}><Icon name="check" size={16} weight="fill" /> La foto coincide con la del remitente</p>
                <p style={{ fontSize: 13, fontWeight: 700 }}>Llévalo al {hs.nombre} ({hs.zona}). Escanea su QR y se abre un casillero.</p>
                <button type="button" className="btn btn-coral" style={{ padding: 11 }} onClick={() => fijar(p.id, 'casillero')}><Icon name="qr" size={18} weight="bold" /> Escanear HoneySpot</button>
              </>
            )}
            {e === 'casillero' && (
              <>
                <SelloSecureBike />
                <Casillero numero={p.casillero} abierto color={CORAL} />
                <PasosSeguridad hechos={2} pasos={['SecureBike verificó tu cuenta HIVE', `Cerradura del casillero ${p.casillero} abierta`]} />
                <div className="esperando"><span className="punto-vivo" style={{ background: CORAL_CLARO }} /><span>Deja el paquete y cierra la puerta. Los sensores lo detectan solos.</span></div>
              </>
            )}
            {e === 'cerrando' && (
              <>
                <Casillero numero={p.casillero} abierto={false} color={CORAL} />
                <PasosSeguridad hechos={pasoCierre} pasos={['El sensor de presencia detectó el paquete', 'El sensor de puerta confirmó el cierre', 'Se envió la llave de acceso a quien recibe']} />
              </>
            )}
            {e === 'entregado' && <p className="fila" style={{ gap: 8, fontWeight: 800, color: '#5FD3A6' }}><Icon name="check" size={20} weight="fill" /> Entregado en el HoneySpot · L {p.pago} a tu cuenta</p>}
          </div>
        );
      })}
      <SugerenciaEnApp />
    </div>
  );
}
