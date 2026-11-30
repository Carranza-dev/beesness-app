import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { nivelDe, useStore, rolEn } from '../store';
import { MENSAJEROS, RUTA_ENVIO, RUTINAS, SERVICIOS, HONEYSPOTS } from '../data';
import Mapa from '../components/Mapa';
import { Avatar, BotonesMapa, Chips, Estrellas, LogoServicio, PinMovil, PinPunto, SugerenciaEnApp, EncabezadoApp, CodigoHex, Casillero, SelloSecureBike, PasosSeguridad } from '../components/Comunes';
import Icon from '../components/Icon';

const CORAL = SERVICIOS.mandategus.color;
const CORAL_CLARO = SERVICIOS.mandategus.claro;

const PEDIDOS_RUTA = [
  { id: 'p1', negocio: 'Dulces Doña Tere', que: 'Caja de pasteles', de: 'Col. Palmira', a: 'UNAH, Edificio C3', pago: 35, valor: 450, clave: '4518' },
  { id: 'p2', negocio: 'Tienda Kaxa', que: 'Audífonos', de: 'Los Próceres', a: 'HoneySpot Edificio B2', pago: 40, valor: 900, clave: '9064', honeyspot: 'hs-b2', casillero: 17 },
];

const ahora = () => new Date().toLocaleTimeString('es-HN', { hour: 'numeric', minute: '2-digit' });

// Foto del producto (simulada): obligatoria al enviar, al recoger y al entregar
function Foto({ tomada, onTomar, texto, etiqueta = 'Toma una foto del producto' }) {
  const [flash, setFlash] = useState(false);
  const tomar = () => { setFlash(true); setTimeout(() => { setFlash(false); onTomar(ahora()); }, 450); };
  if (tomada) return (
    <div className="foto-tomada aparecer">
      <div className="foto-img"><Icon name="package" size={40} color="#121212" weight="duotone" /><span>{texto || 'Paquete'}</span></div>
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
  const movil = useMemo(() => ({ clave: 'paquete', nodo: <PinMovil icono="package" color={CORAL} tinta="#121212" /> }), []);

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
          style={{ background: vista === id ? CORAL : 'transparent', color: vista === id ? '#121212' : '#B3AA9B' }}>{txt}</button>
      ))}
    </div>
  );
}

function Protecciones() {
  return (
    <div className="tarjeta" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 14 }}>
      <p className="fila" style={{ gap: 8, fontWeight: 800 }}><Icon name="shield" size={20} color={CORAL_CLARO} weight="fill" /> Tu paquete está protegido</p>
      {['Foto al enviar, al recoger y al entregar', 'Solo se entrega con el código de quien recibe', 'El pago al socio se libera hasta la entrega', 'Socios verificados con HIVE y con límite de valor por nivel', 'Casilleros HoneySpot con la seguridad de SecureBike'].map((x) => (
        <p key={x} className="fila muted" style={{ gap: 8, fontSize: 13 }}><Icon name="checkSolo" size={14} color="#5FD3A6" weight="bold" /> {x}</p>
      ))}
    </div>
  );
}

/* ---------------- Usuario: envía, sigue y programa entregas diarias ---------------- */
function VistaUsuario() {
  const { estado, dispatch } = useStore();
  const [vista, setVista] = useState('seguir'); // seguir · enviar · diario
  const [paso, setPaso] = useState('datos'); // datos · quien · perfil · listo
  const [form, setForm] = useState({ descripcion: '', destino: 'UNAH, Edificio B2', valor: '600' });
  const [foto, setFoto] = useState(null);
  const [elegido, setElegido] = useState(null);
  const [creado, setCreado] = useState(null);
  const [rutina, setRutina] = useState({ que: '', proveedor: '', hora: '06:30', dias: 'L a V' });
  const [programadas, setProgramadas] = useState([]);
  const [entrega, setEntrega] = useState('honeyspot'); // honeyspot · persona
  const [spot, setSpot] = useState('hs-b2');
  const [recoger, setRecoger] = useState(null); // null · ingresar · abierto
  const [codigoIn, setCodigoIn] = useState('');
  const [cerrado, setCerrado] = useState(false);
  const envio = estado.envios.find((e) => e.estado !== 'Entregado') || estado.envios[0];
  const hsEnvio = envio?.honeyspot ? HONEYSPOTS.find((h) => h.id === envio.honeyspot) : null;
  const hsSel = HONEYSPOTS.find((h) => h.id === spot);
  const valor = Number(form.valor) || 0;
  const m = MENSAJEROS.find((x) => x.id === elegido);

  const cambiar = (v) => { setVista(v); if (v === 'enviar') { setPaso('datos'); setFoto(null); setElegido(null); } };
  const confirmar = () => {
    const codigo = 'MT-' + Math.floor(1000 + Math.random() * 9000);
    const enSpot = entrega === 'honeyspot';
    const nuevo = { codigo, descripcion: form.descripcion || 'Paquete', origen: 'Tu dirección', destino: enSpot ? hsSel.nombre : form.destino, estado: `${m.nombre.split(' ')[0]} va a recogerlo`, hora: m.llega, progreso: 0.05, clave: String(Math.floor(1000 + Math.random() * 9000)), foto, honeyspot: enSpot ? spot : null, casillero: enSpot ? 10 + Math.floor(Math.random() * 10) : null };
    dispatch({ type: 'envio', envio: nuevo });
    dispatch({ type: 'uso', svc: 'mandategus' });
    setCreado(nuevo);
    setPaso('listo');
  };

  return (
    <>
      <Pestanas tabs={[['seguir', 'Seguir'], ['enviar', 'Enviar'], ['diario', 'Todos los días']]} vista={vista} setVista={cambiar} />

      {vista === 'seguir' && envio && (
        <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <p className="etiqueta" style={{ color: CORAL_CLARO }}>{envio.codigo} · {envio.estado}</p>
            <h1 style={{ fontSize: 22, marginTop: 6 }}>{envio.descripcion}</h1>
            <p className="muted" style={{ marginTop: 4 }}>{envio.origen} → {envio.destino}{envio.estado === 'Entregado' ? '' : ` · ${hsEnvio && envio.estado === 'Listo para recoger' ? 'llegó' : 'llega'} a las ${envio.hora}`}</p>
          </div>

          {hsEnvio && envio.estado === 'Listo para recoger' && !recoger && (
            <div className="honeyspot">
              <div className="fila" style={{ gap: 12 }}>
                <div className="hex" style={{ width: 46, height: 53, flex: 'none', background: '#F2C060', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="caja" size={24} color="#121212" weight="bold" /></div>
                <div style={{ flex: 1 }}><b style={{ display: 'block', fontSize: 16 }}>Tu paquete está en el {hsEnvio.nombre}</b><small className="muted">{hsEnvio.zona} · {hsEnvio.horario}</small></div>
              </div>
              <div className="fila" style={{ justifyContent: 'space-between', marginTop: 12 }}>
                <span className="muted" style={{ fontSize: 13 }}>Casillero {envio.casillero} · lo guardamos 48 horas</span>
              </div>
              <button type="button" className="btn btn-dorado" style={{ marginTop: 12, width: '100%' }} onClick={() => { setRecoger('ingresar'); setCodigoIn(''); }}><Icon name="unlock" size={20} weight="bold" /> Estoy en el HoneySpot</button>
            </div>
          )}

          {hsEnvio && recoger === 'ingresar' && (
            <div className="tarjeta aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
              <SelloSecureBike />
              <p className="etiqueta" style={{ color: '#F2C060' }}>Abrir casillero {envio.casillero}</p>
              <p className="muted" style={{ fontSize: 13, lineHeight: 1.4 }}>Escribe en la pantalla del HoneySpot tu código de retiro. También puedes escanear el QR del HoneySpot con esta app.</p>
              <label className="clave-entrada">
                <CodigoHex codigo={codigoIn.padEnd(4, '·')} encendidas={codigoIn === envio.clave ? 4 : 0} tam={44} />
                <input inputMode="numeric" maxLength={4} aria-label="Código de retiro" value={codigoIn} autoFocus onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, '');
                  setCodigoIn(v);
                  if (v === envio.clave) setTimeout(() => { setRecoger('abierto'); dispatch({ type: 'recogido', codigo: envio.codigo }); }, 700);
                }} />
              </label>
              <p className="muted" style={{ fontSize: 12 }}>{codigoIn.length === 4 && codigoIn !== envio.clave ? 'Ese no es tu código, revísalo.' : `Tu código de retiro es ${envio.clave}.`}</p>
              <Casillero numero={envio.casillero} abierto={false} />
            </div>
          )}

          {hsEnvio && recoger === 'abierto' && (
            <div className="tarjeta aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
              <SelloSecureBike />
              <Casillero numero={envio.casillero} abierto={!cerrado} />
              <h2 style={{ fontSize: 20 }}>{cerrado ? 'Paquete retirado' : `Casillero ${envio.casillero} abierto`}</h2>
              <PasosSeguridad hechos={cerrado ? 4 : 2} pasos={['SecureBike validó tu código de retiro', `Cerradura del casillero ${envio.casillero} abierta`, 'El sensor de presencia ya no detecta el paquete', 'El sensor de puerta confirmó el cierre']} />
              {cerrado
                ? <button type="button" className="btn btn-coral" style={{ width: '100%' }} onClick={() => { setRecoger(null); setCerrado(false); }}>Listo</button>
                : <button type="button" className="btn btn-coral" style={{ width: '100%' }} onClick={() => setCerrado(true)}><Icon name="lock" size={18} weight="bold" /> Ya lo saqué y cerré la puerta</button>}
              <p className="muted" style={{ fontSize: 12 }}>Si la puerta queda abierta o alguien la fuerza, el HoneySpot suena y avisa a seguridad.</p>
            </div>
          )}

          {!hsEnvio && envio.estado !== 'Entregado' && (
            <div className="tarjeta fila" style={{ justifyContent: 'space-between' }}>
              <div><p className="muted" style={{ fontSize: 13 }}>Código de entrega</p><b style={{ font: '800 28px var(--titulo)', letterSpacing: '.2em' }}>{envio.clave}</b></div>
              <p className="muted" style={{ fontSize: 13, maxWidth: 150, textAlign: 'right' }}>Dalo solo cuando tengas el paquete en la mano</p>
            </div>
          )}
          {hsEnvio && envio.estado !== 'Listo para recoger' && envio.estado !== 'Entregado' && (
            <div className="tarjeta fila" style={{ justifyContent: 'space-between' }}>
              <div><p className="muted" style={{ fontSize: 13 }}>Código de retiro</p><b style={{ font: '800 28px var(--titulo)', letterSpacing: '.2em' }}>{envio.clave}</b></div>
              <p className="muted" style={{ fontSize: 13, maxWidth: 150, textAlign: 'right' }}>Te avisamos cuando esté en el {hsEnvio.nombre}</p>
            </div>
          )}
          {!recoger && <Protecciones />}
          <Link to={`/envio/${envio.codigo}`} className="btn btn-linea" style={{ color: CORAL_CLARO }} target="_blank"><Icon name="pin" size={20} /> Enlace de seguimiento para quien recibe</Link>
          <SugerenciaEnApp />
        </div>
      )}

      {vista === 'enviar' && paso === 'datos' && (
        <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="campo"><label htmlFor="desc">¿Qué envías?</label><input id="desc" placeholder="Ej. Zapatos talla 40" value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} /></div>
          <div className="campo" style={{ maxWidth: 160 }}><label htmlFor="valor">Valor (L)</label><input id="valor" inputMode="numeric" value={form.valor} onChange={(e) => setForm({ ...form, valor: e.target.value.replace(/\D/g, '') })} /></div>
          <p style={{ fontWeight: 700, fontSize: 14, color: '#B3AA9B' }}>¿Cómo lo recibe?</p>
          <div className="segmento" style={{ maxWidth: 'none' }}>
            {[['honeyspot', 'En un HoneySpot', 'Lo recoge con un código'], ['persona', 'En persona', 'En una dirección']].map(([id, n, d]) => (
              <button key={id} type="button" className={entrega === id ? 'on' : ''} onClick={() => setEntrega(id)}><b style={{ fontSize: 15 }}>{n}</b><small>{d}</small></button>
            ))}
          </div>
          {entrega === 'persona' ? (
            <div className="campo"><label htmlFor="dest">Dirección de entrega</label><input id="dest" value={form.destino} onChange={(e) => setForm({ ...form, destino: e.target.value })} /></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {HONEYSPOTS.map((h) => (
                <button key={h.id} type="button" className="resultado" aria-pressed={spot === h.id} onClick={() => setSpot(h.id)} style={spot === h.id ? { background: '#2B2418', boxShadow: '0 0 0 1.5px #F2C060' } : null}>
                  <span className="resultado-icono" style={{ background: spot === h.id ? '#F2C060' : undefined }}><Icon name="caja" size={18} color={spot === h.id ? '#121212' : '#F5F1E8'} weight="bold" /></span>
                  <span style={{ flex: 1, minWidth: 0 }}><b>{h.nombre}</b><small>{h.zona} · {h.libres} casilleros libres</small></span>
                </button>
              ))}
            </div>
          )}
          <Foto tomada={foto} onTomar={setFoto} texto={form.descripcion} />
          <button type="button" className="btn btn-coral" disabled={!foto} onClick={() => setPaso('quien')}><Icon name="users" size={20} weight="bold" /> Ver quién puede llevarlo</button>
        </div>
      )}

      {vista === 'enviar' && paso === 'quien' && (
        <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button type="button" className="fila" onClick={() => setPaso('datos')} style={{ background: 'none', border: 0, color: '#B3AA9B', padding: 0, gap: 6, fontWeight: 700 }}><Icon name="back" size={16} weight="bold" /> Editar envío</button>
          <h1 style={{ fontSize: 22 }}>Socios que pasan por ahí</h1>
          <p className="muted" style={{ fontSize: 14, marginTop: -4 }}>Ya van hacia {entrega === 'honeyspot' ? hsSel.nombre : form.destino}. Solo aparecen quienes pueden llevar un paquete de L {valor.toLocaleString('es-HN')}.</p>
          {MENSAJEROS.map((x) => {
            const puede = x.limite >= valor;
            return (
              <button key={x.id} type="button" className="item" disabled={!puede} onClick={() => { setElegido(x.id); setPaso('perfil'); }} style={{ alignItems: 'flex-start', opacity: puede ? 1 : 0.45 }}>
                <Avatar inicial={x.inicial} color={x.color} tam={42} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="fila" style={{ justifyContent: 'space-between', gap: 8 }}><b>{x.nombre}</b><Estrellas valor={x.estrellas} /></div>
                  <small style={{ display: 'block' }}>{x.vehiculo} · {x.entregas} entregas · {x.nivel}</small>
                  <small style={{ display: 'block', marginTop: 4, fontWeight: 700, color: puede ? CORAL_CLARO : '#8F877A' }}>{puede ? `Recoge ${x.recoge} · entrega ${x.llega}` : `Su nivel le permite hasta L ${x.limite.toLocaleString('es-HN')}`}</small>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {vista === 'enviar' && paso === 'perfil' && m && (
        <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <button type="button" className="fila" onClick={() => setPaso('quien')} style={{ background: 'none', border: 0, color: '#B3AA9B', padding: 0, gap: 6, fontWeight: 700 }}><Icon name="back" size={16} weight="bold" /> Ver otros</button>
          <div className="fila" style={{ gap: 14 }}>
            <Avatar inicial={m.inicial} color={m.color} tam={64} />
            <div style={{ flex: 1 }}>
              <h1 style={{ fontSize: 22 }}>{m.nombre}</h1>
              <p className="fila" style={{ gap: 6, marginTop: 6, color: '#5FD3A6', fontWeight: 700, fontSize: 13 }}><Icon name="shield" size={16} weight="bold" /> Verificado con HIVE · {m.nivel}</p>
            </div>
          </div>
          <div className="tarjeta" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8, textAlign: 'center', padding: 12 }}>
            <div><b style={{ font: '800 20px var(--titulo)' }}>{m.estrellas.toFixed(1)}</b><p className="muted" style={{ fontSize: 12 }}>calificación</p></div>
            <div><b style={{ font: '800 20px var(--titulo)' }}>{m.entregas}</b><p className="muted" style={{ fontSize: 12 }}>entregas</p></div>
            <div><b style={{ font: '800 20px var(--titulo)' }}>0</b><p className="muted" style={{ fontSize: 12 }}>reclamos</p></div>
          </div>
          <div className="item" style={{ background: '#2A2622' }}><Icon name="route" size={22} color={CORAL_CLARO} /><div style={{ flex: 1 }}><b>Recoge {m.recoge}, entrega {m.llega}</b><small>{m.vehiculo} · ya va hacia {entrega === 'honeyspot' ? hsSel.nombre : form.destino}</small></div></div>
          <div className="tarjeta fila" style={{ justifyContent: 'space-between', padding: 12 }}><span className="muted">Costo del envío</span><b style={{ font: '800 20px var(--titulo)' }}>L 40</b></div>
          <button type="button" className="btn btn-coral" onClick={confirmar}>Elegir a {m.nombre.split(' ')[0]}</button>
        </div>
      )}

      {vista === 'enviar' && paso === 'listo' && creado && m && (
        <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="fila"><Icon name="check" size={26} color={CORAL_CLARO} weight="fill" /><h1 style={{ fontSize: 22 }}>{m.nombre.split(' ')[0]} recoge tu paquete {m.recoge}</h1></div>
          <div className="tarjeta fila" style={{ justifyContent: 'space-between' }}>
            <div><p className="muted" style={{ fontSize: 13 }}>{creado.honeyspot ? 'Código de retiro' : 'Código para quien recibe'}</p><b style={{ font: '800 28px var(--titulo)', letterSpacing: '.2em' }}>{creado.clave}</b></div>
            <p className="muted" style={{ fontSize: 13, maxWidth: 140, textAlign: 'right' }}>{creado.codigo} · se lo enviamos por mensaje</p>
          </div>
          {creado.honeyspot && <p className="muted" style={{ fontSize: 13, lineHeight: 1.4 }}>{m.nombre.split(' ')[0]} lo deja en el casillero {creado.casillero} del {creado.destino}. Quien recibe llega cuando quiera y lo abre con este código.</p>}
          <Protecciones />
          <Link to={`/envio/${creado.codigo}`} className="btn btn-coral" target="_blank">Ver enlace de seguimiento</Link>
        </div>
      )}

      {vista === 'diario' && (
        <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <p className="etiqueta" style={{ color: CORAL_CLARO }}>MandaTegus Empresas</p>
            <h1 style={{ fontSize: 22, marginTop: 6 }}>Lo que tu negocio recibe todos los días</h1>
            <p className="muted" style={{ marginTop: 6, lineHeight: 1.45, fontSize: 14 }}>Pan, insumos, medicamentos o documentos. Un socio que ya pasa por tu proveedor a esa hora lo trae cada día, con foto y firma de recibido.</p>
          </div>
          <div className="campo"><label htmlFor="rq">¿Qué recibes?</label><input id="rq" placeholder="Ej. Pan y tortillas" value={rutina.que} onChange={(e) => setRutina({ ...rutina, que: e.target.value })} /></div>
          <div className="fila" style={{ gap: 10 }}>
            <div className="campo" style={{ flex: 1, minWidth: 0 }}><label htmlFor="rp">¿De dónde?</label><input id="rp" placeholder="Ej. Panadería en Col. Kennedy" value={rutina.proveedor} onChange={(e) => setRutina({ ...rutina, proveedor: e.target.value })} /></div>
            <div className="campo" style={{ width: 138, flex: 'none' }}><label htmlFor="rh">Antes de</label><input id="rh" type="time" value={rutina.hora} onChange={(e) => setRutina({ ...rutina, hora: e.target.value })} /></div>
          </div>
          <Chips opciones={['L a V', 'L a S', 'Todos los días']} valor={rutina.dias} onCambio={(d) => setRutina({ ...rutina, dias: d })} color={CORAL} />
          <button type="button" className="btn btn-coral" disabled={!rutina.que || !rutina.proveedor} onClick={() => { setProgramadas((p) => [{ ...rutina, id: Date.now() }, ...p]); setRutina({ que: '', proveedor: '', hora: '06:30', dias: 'L a V' }); }}>
            <Icon name="calendar" size={20} weight="bold" /> Programar entrega diaria
          </button>
          <p className="etiqueta" style={{ marginTop: 4 }}>Tus entregas programadas</p>
          {programadas.map((r) => (
            <div key={r.id} className="item aparecer"><Icon name="calendar" size={22} color={CORAL_CLARO} /><div style={{ flex: 1 }}><b>{r.que}</b><small>{r.proveedor} · {r.dias} antes de {r.hora} · buscando socio</small></div></div>
          ))}
          {RUTINAS.slice(0, 2).map((r) => (
            <div key={r.id} className="item"><Icon name="calendar" size={22} color={CORAL_CLARO} /><div style={{ flex: 1 }}><b>{r.que}</b><small>{r.proveedor} · {r.dias}, {r.hora} · {r.estado}</small></div></div>
          ))}
          <p className="muted" style={{ fontSize: 13 }}>Plan mensual por ruta. Tu empresa ve todo en el panel HIVE.</p>
        </div>
      )}
    </>
  );
}

/* ---------------- Socio: recoge y entrega en su ruta ---------------- */
function VistaSocio() {
  const { estado, dispatch } = useStore();
  const [vista, setVista] = useState('ruta'); // ruta · diarias
  const [estados, setEstados] = useState({}); // id → aceptado · recogido · entregado
  const [fotos, setFotos] = useState({});
  const [codigos, setCodigos] = useState({});
  const [error, setError] = useState(null);
  const [pasoCierre, setPasoCierre] = useState(0);
  const limite = { Larva: 500, Obrera: 1000, Exploradora: 2000, Guardiana: 3000, Reina: 100000 }[nivelDe(estado.racha).actual.nombre];

  const fijar = (id, e) => setEstados((s) => ({ ...s, [id]: e }));
  const entregar = (p) => {
    if (codigos[p.id] !== p.clave) { setError(p.id); return; }
    setError(null);
    fijar(p.id, 'entregado');
    dispatch({ type: 'uso', svc: 'mandategus' });
  };

  return (
    <>
      <Pestanas tabs={[['ruta', 'En mi ruta'], ['diarias', 'Entregas diarias']]} vista={vista} setVista={setVista} />
      {vista === 'ruta' && (
        <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p className="muted" style={{ fontSize: 14 }}>Paquetes que coinciden con tu viaje de hoy. Como {nivelDe(estado.racha).actual.nombre} puedes llevar hasta L {limite.toLocaleString('es-HN')}.</p>
          {PEDIDOS_RUTA.map((p) => {
            const e = estados[p.id];
            const puede = p.valor <= limite;
            return (
              <div key={p.id} className="tarjeta" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 14, opacity: puede ? 1 : 0.5 }}>
                <div className="fila" style={{ alignItems: 'flex-start' }}>
                  <Icon name="store" size={22} color={CORAL_CLARO} />
                  <div style={{ flex: 1 }}><b>{p.negocio} · {p.que}</b><p className="muted" style={{ fontSize: 13 }}>{p.de} → {p.a} · valor L {p.valor.toLocaleString('es-HN')}</p></div>
                  <b style={{ color: '#5FD3A6' }}>+L {p.pago}</b>
                </div>
                {!puede && <p className="muted" style={{ fontSize: 13 }}>Sube de nivel para llevar paquetes de este valor.</p>}
                {puede && !e && <button type="button" className="btn btn-coral" style={{ padding: 11 }} onClick={() => fijar(p.id, 'aceptado')}>Aceptar</button>}
                {e === 'aceptado' && (
                  <>
                    <p style={{ fontSize: 13, fontWeight: 700 }}>Al recogerlo, toma una foto. La comparamos con la del remitente.</p>
                    <Foto tomada={fotos[p.id]} onTomar={(h) => { setFotos((f) => ({ ...f, [p.id]: h })); setTimeout(() => fijar(p.id, 'recogido'), 900); }} texto={p.que} etiqueta="Foto al recoger" />
                  </>
                )}
                {e === 'recogido' && p.honeyspot && (
                  <>
                    <p className="fila" style={{ gap: 6, fontSize: 13, color: '#5FD3A6', fontWeight: 700 }}><Icon name="check" size={16} weight="fill" /> La foto coincide con la del remitente</p>
                    <p style={{ fontSize: 13, fontWeight: 700 }}>Llévalo al {p.a}. Escanea su QR y se abre el casillero {p.casillero}.</p>
                    <button type="button" className="btn btn-coral" style={{ padding: 11 }} onClick={() => fijar(p.id, 'casillero')}><Icon name="qr" size={18} weight="bold" /> Escanear HoneySpot</button>
                  </>
                )}
                {e === 'casillero' && (
                  <>
                    <SelloSecureBike />
                    <Casillero numero={p.casillero} abierto />
                    <PasosSeguridad hechos={2} pasos={['SecureBike verificó tu cuenta HIVE', `Cerradura del casillero ${p.casillero} abierta`]} />
                    <p style={{ fontSize: 13, fontWeight: 700 }}>Deja el paquete y cierra la puerta.</p>
                    <button type="button" className="btn btn-coral" style={{ padding: 11 }} onClick={() => {
                      fijar(p.id, 'cerrando'); setPasoCierre(0);
                      [1, 2].forEach((n) => setTimeout(() => setPasoCierre(n), n * 700));
                      setTimeout(() => { fijar(p.id, 'entregado'); dispatch({ type: 'uso', svc: 'mandategus' }); }, 2100);
                    }}><Icon name="lock" size={18} weight="bold" /> Ya lo dejé y cerré</button>
                  </>
                )}
                {e === 'cerrando' && (
                  <>
                    <Casillero numero={p.casillero} abierto={false} />
                    <PasosSeguridad hechos={pasoCierre} pasos={['El sensor de presencia detectó el paquete', 'El sensor de puerta confirmó el cierre']} />
                  </>
                )}
                {e === 'recogido' && !p.honeyspot && (
                  <>
                    <p className="fila" style={{ gap: 6, fontSize: 13, color: '#5FD3A6', fontWeight: 700 }}><Icon name="check" size={16} weight="fill" /> La foto coincide con la del remitente</p>
                    <div className="fila" style={{ gap: 8 }}>
                      <div className="campo" style={{ flex: 1, minWidth: 0 }}><input inputMode="numeric" maxLength={4} aria-label="Código de quien recibe" placeholder="Código" value={codigos[p.id] || ''} onChange={(ev) => setCodigos((c) => ({ ...c, [p.id]: ev.target.value.replace(/\D/g, '') }))} style={{ padding: 11, letterSpacing: '.2em', width: '100%' }} /></div>
                      <button type="button" className="btn btn-coral" style={{ padding: '11px 14px' }} onClick={() => entregar(p)}>Entregar</button>
                    </div>
                    <p className="muted" style={{ fontSize: 12 }}>{error === p.id ? 'Ese código no es. Pídeselo otra vez a quien recibe.' : `Demo, el código es ${p.clave}.`}</p>
                  </>
                )}
                {e === 'entregado' && <p className="fila" style={{ gap: 8, fontWeight: 800, color: '#5FD3A6' }}><Icon name="check" size={20} weight="fill" /> Entregado con éxito · L {p.pago} a tu cuenta</p>}
              </div>
            );
          })}
          <SugerenciaEnApp />
        </div>
      )}
      {vista === 'diarias' && (
        <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p className="muted" style={{ fontSize: 14 }}>Rutas fijas de empresas que pasan por tu camino. Ingreso seguro cada semana.</p>
          {RUTINAS.map((r) => (
            <div key={r.id} className="item" style={{ alignItems: 'flex-start' }}>
              <Icon name="calendar" size={22} color={CORAL_CLARO} />
              <div style={{ flex: 1 }}><b>{r.empresa}</b><small style={{ display: 'block' }}>{r.que} · de {r.proveedor}</small><small style={{ display: 'block', marginTop: 2 }}>{r.dias}, antes de {r.hora}</small></div>
              <b style={{ color: '#5FD3A6', fontSize: 14 }}>L 600/mes</b>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
