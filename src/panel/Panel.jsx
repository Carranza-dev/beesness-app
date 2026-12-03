import { useMemo, useState } from 'react';
import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { COLMENAS_GRUPALES, ESTACIONES, MIEMBROS, SERVICIOS, RUTINAS, HONEYSPOTS } from '../data';
import { useStore } from '../store';
import Mapa from '../components/Mapa';
import { PinEstacion } from '../components/Comunes';
import Icon from '../components/Icon';

// Consola de HIVE para universidades, empresas y negocios (versión PC)
const MENU = [
  ['resumen', 'Resumen', 'grid'],
  ['miembros', 'Miembros', 'users'],
  ['estaciones', 'Estaciones · SecureBike', 'shield'],
  ['movilidad', 'Movilidad', 'chart'],
  ['envios', 'Envíos', 'package'],
  ['colmena', 'Colmena grupal', 'trophy'],
];

const COLOR_ESTADO = { Verificado: ['#0F3D2C', '#5FD3A6'], Pendiente: ['#3A3020', '#F2C060'], Rechazado: ['#3A2620', '#E2725B'] };

function Titulo({ eyebrow, titulo, children }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
      <div>
        <p className="etiqueta" style={{ color: '#8FB0EA' }}>{eyebrow}</p>
        <h1 style={{ fontSize: 34, marginTop: 6 }}>{titulo}</h1>
      </div>
      {children}
    </div>
  );
}

function Barras({ datos, color = '#F2C060', sufijo = '' }) {
  const max = Math.max(...datos.map((d) => d.v));
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 200, padding: '10px 4px 0' }} role="img" aria-label={datos.map((d) => `${d.k}: ${d.v}${sufijo}`).join(', ')}>
      {datos.map((d, i) => (
        <div key={d.k} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}>
          <span style={{ fontWeight: 800, fontSize: 13 }}>{d.v.toLocaleString('es-HN')}{sufijo}</span>
          <div style={{ width: '100%', maxWidth: 54, height: `${(d.v / max) * 150}px`, borderRadius: '8px 8px 0 0', background: i === datos.length - 1 ? color : '#3A352F' }} />
          <span className="muted" style={{ fontSize: 12 }}>{d.k}</span>
        </div>
      ))}
    </div>
  );
}

function Resumen() {
  const { estado } = useStore();
  return (
    <>
      <Titulo eyebrow="Universidad Nacional Autónoma de Honduras" titulo="Resumen de noviembre" />
      <div className="kpis">
        <div className="kpi"><span className="muted">Miembros verificados</span><b>4,812</b><span style={{ color: '#5FD3A6', fontSize: 13, fontWeight: 700 }}>+312 este mes</span></div>
        <div className="kpi"><span className="muted">Viajes compartidos</span><b>9,340</b><span className="muted" style={{ fontSize: 13 }}>MueveTegus</span></div>
        <div className="kpi"><span className="muted">Recorridos en bici</span><b>6,128</b><span className="muted" style={{ fontSize: 13 }}>UBike · 50 bicis</span></div>
        <div className="kpi"><span className="muted">Envíos entregados</span><b>{(1205 + estado.envios.length).toLocaleString('es-HN')}</b><span className="muted" style={{ fontSize: 13 }}>MandaTegus</span></div>
      </div>
      <div className="kpis" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
        <div className="kpi">
          <p style={{ fontWeight: 800 }}>Recorridos en UBike por semana</p>
          <Barras datos={[{ k: 'Sem 1', v: 1210 }, { k: 'Sem 2', v: 1384 }, { k: 'Sem 3', v: 1597 }, { k: 'Sem 4', v: 1937 }]} />
        </div>
        <div className="kpi">
          <p style={{ fontWeight: 800 }}>Licencias HIVE activas</p>
          <p style={{ font: '800 48px var(--titulo)', marginTop: 12 }}>6</p>
          <p className="muted" style={{ lineHeight: 1.5 }}>Identidad, verificación, pagos, mapas, notificaciones e informes para toda la comunidad, sin construir una plataforma propia.</p>
        </div>
      </div>
    </>
  );
}

function Miembros() {
  const [lista, setLista] = useState(MIEMBROS);
  const [filtro, setFiltro] = useState('Todos');
  const cambiar = (i, estado) => setLista((l) => l.map((m, j) => (j === i ? { ...m, estado } : m)));
  const vistos = lista.map((m, i) => ({ ...m, i })).filter((m) => filtro === 'Todos' || m.estado === filtro);
  return (
    <>
      <Titulo eyebrow="HIVE · Verificación" titulo="Miembros de la organización">
        <div className="fila" style={{ gap: 6, background: '#1E1C19', padding: 4, borderRadius: 12 }}>
          {['Todos', 'Pendiente', 'Verificado', 'Rechazado'].map((f) => (
            <button key={f} type="button" onClick={() => setFiltro(f)} aria-pressed={filtro === f} style={{ padding: '8px 14px', borderRadius: 9, border: 0, background: filtro === f ? '#2A2622' : 'transparent', color: filtro === f ? '#F5F1E8' : '#B3AA9B', fontWeight: 700 }}>{f}</button>
          ))}
        </div>
      </Titulo>
      <p className="muted">La organización confirma que cada persona le pertenece. Esa verificación vale en MueveTegus, UBike y MandaTegus.</p>
      <div className="tabla-caja">
        <table>
          <thead><tr><th>Nombre</th><th>Cuenta o código</th><th>Tipo</th><th>Estado</th><th>Acción</th></tr></thead>
          <tbody>
            {vistos.map((m) => {
              const [bg, fg] = COLOR_ESTADO[m.estado];
              return (
                <tr key={m.i}>
                  <td style={{ fontWeight: 700 }}>{m.nombre}</td>
                  <td className="muted">{m.cuenta}</td>
                  <td>{m.tipo}</td>
                  <td><span className="estado" style={{ background: bg, color: fg }}>{m.estado}</span></td>
                  <td>
                    {m.estado === 'Pendiente' ? (
                      <div className="fila" style={{ gap: 8 }}>
                        <button type="button" className="btn" style={{ padding: '7px 12px', fontSize: 13, background: '#159A6C', color: '#F5F1E8' }} onClick={() => cambiar(m.i, 'Verificado')}>Verificar</button>
                        <button type="button" className="btn btn-linea" style={{ padding: '7px 12px', fontSize: 13, color: '#E2725B' }} onClick={() => cambiar(m.i, 'Rechazado')}>Rechazar</button>
                      </div>
                    ) : <span className="muted" style={{ fontSize: 13 }}>Sin acciones</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="muted" style={{ fontSize: 13 }}>Nombres y cuentas de ejemplo.</p>
    </>
  );
}

function Estaciones() {
  const [sel, setSel] = useState(null);
  const marcadores = useMemo(() => ESTACIONES.map((e) => ({ id: e.id, lngLat: e.lngLat, nodo: <PinEstacion bicis={e.bicis} activo={e.id === sel} />, onClick: () => setSel(e.id), etiqueta: e.nombre })), [sel]);
  const total = ESTACIONES.reduce((s, e) => s + e.bicis, 0);
  return (
    <>
      <Titulo eyebrow="SecureBike" titulo="Estaciones y bicicletas">
        <img src="/img/securebike.png" alt="SecureBike" style={{ width: 54, height: 54, objectFit: 'contain' }} />
      </Titulo>
      <div className="kpis">
        <div className="kpi"><span className="muted">Bicis en estación</span><b>{total}</b></div>
        <div className="kpi"><span className="muted">En uso ahora</span><b>{50 - total}</b></div>
        <div className="kpi"><span className="muted">Desbloqueos hoy</span><b>312</b></div>
        <div className="kpi"><span className="muted">Alertas</span><b style={{ color: '#E2725B' }}>{ESTACIONES.filter((e) => e.alerta).length}</b></div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ flex: '2 1 420px', borderRadius: 18, overflow: 'hidden', border: '1px solid #2F2B26' }}>
          <Mapa centro={[-87.1637, 14.0855]} zoom={16.3} encuadre={ESTACIONES.map((e) => e.lngLat)} marcadores={marcadores} altura={420} />
        </div>
        <div style={{ flex: '1 1 260px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {ESTACIONES.map((e) => (
            <button key={e.id} type="button" className="item" onClick={() => setSel(e.id)} style={{ border: e.id === sel ? '1.5px solid #F2C060' : 0 }}>
              <Icon name={e.alerta ? 'warn' : 'check'} size={20} color={e.alerta ? '#E2725B' : '#5FD3A6'} weight="bold" />
              <div style={{ flex: 1 }}><b>{e.nombre}</b><small>{e.bicis} de {e.candados} candados con bici{e.alerta ? ` · ${e.alerta}` : ''}</small></div>
            </button>
          ))}
        </div>
      </div>
      <div className="tabla-caja">
        <table>
          <thead><tr><th>Hora</th><th>Usuario</th><th>Bici</th><th>Estación</th><th>Resultado</th></tr></thead>
          <tbody>
            {[['7:05 a. m.', 'Isaac C.', 'UB-0217', 'Portón principal', 'Autorizado'], ['7:02 a. m.', 'Andrea M.', 'UB-0104', 'Edificio C3', 'Autorizado'], ['6:58 a. m.', 'Cuenta sin verificar', 'UB-0331', 'Alma Máter', 'Rechazado']].map((r) => (
              <tr key={r[0] + r[2]}>{r.map((c, i) => <td key={i} style={i === 4 ? { color: c === 'Autorizado' ? '#5FD3A6' : '#E2725B', fontWeight: 800 } : undefined}>{c}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>

      <Titulo eyebrow="Antirrobo" titulo="Alertas de seguridad" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {ALERTAS_SB.map((a) => (
          <div key={a.titulo} className="item" style={{ alignItems: 'flex-start', border: a.grave ? '1.5px solid #E2725B' : 0 }}>
            <Icon name={a.icono} size={22} color={a.grave ? '#E2725B' : '#F2C060'} weight="bold" />
            <div style={{ flex: 1 }}><b>{a.titulo}</b><small>{a.detalle}</small></div>
            <span className="muted" style={{ fontSize: 13, fontWeight: 700 }}>{a.hora}</span>
          </div>
        ))}
      </div>
      <div className="kpis" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
        {COMO_SB.map(([t, d]) => <div key={t} className="kpi"><span style={{ fontWeight: 800, color: '#F5F1E8' }}>{t}</span><span className="muted" style={{ fontSize: 14, lineHeight: 1.45 }}>{d}</span></div>)}
      </div>
    </>
  );
}

const ALERTAS_SB = [
  { grave: true, icono: 'warn', hora: '7:12 a. m.', titulo: 'UB-0144 salió del anclaje 2 en Alma Máter sin recorrido abierto', detalle: 'Alarma de la estación encendida. Guardia de seguridad y cámara del sector avisados.' },
  { grave: false, icono: 'clock', hora: '6:40 a. m.', titulo: 'Recorrido de UB-0098 abierto desde hace 3 horas', detalle: 'Se avisó al usuario. A las 4 horas su cuenta HIVE queda en pausa en los tres servicios.' },
  { grave: false, icono: 'bolt', hora: '5:55 a. m.', titulo: 'Corte de luz en la estación CISE', detalle: 'El UPS mantiene las cerraduras cerradas y el router conectado. Respaldo para unas 2 horas.' },
];

const COMO_SB = [
  ['Solo con cuenta verificada', 'El ESP32 de la estación abre la cerradura solenoide únicamente si HIVE confirma la cuenta del QR.'],
  ['El viaje no termina sin anclar', 'Los sensores de presencia y de bloqueo confirman que la bici volvió. Mientras tanto queda a nombre de quien la sacó.'],
  ['Cierre automático del recorrido', 'Cada bici lleva una etiqueta RFID en el cuadro. El lector del anclaje la reconoce al entrar y cierra el recorrido sin que la persona toque la app.'],
  ['Si sale sin permiso, alarma', 'Si el sensor de presencia nota que falta una bici sin recorrido abierto, el router avisa al panel al instante.'],
  ['Sin luz, sigue cerrada', 'Las cerraduras quedan cerradas al perder energía y el UPS mantiene la comunicación. Nadie aprovecha un apagón.'],
  ['Anclada por el marco', 'La estructura metálica asegura el cuadro de la bici, no la rueda. El gabinete protege la electrónica de golpes y lluvia.'],
];

function Movilidad() {
  return (
    <>
      <Titulo eyebrow="Informe para la universidad" titulo="Movilidad de la comunidad" />
      <div className="kpis">
        <div className="kpi"><span className="muted">Carros que no entraron</span><b>3,110</b><span className="muted" style={{ fontSize: 13 }}>por viajes compartidos</span></div>
        <div className="kpi"><span className="muted">Minutos ahorrados</span><b>73,500</b><span className="muted" style={{ fontSize: 13 }}>en bici vs. a pie</span></div>
        <div className="kpi"><span className="muted">CO₂ evitado</span><b>18.6 t</b><span className="muted" style={{ fontSize: 13 }}>estimado</span></div>
      </div>
      <div className="kpis" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
        <div className="kpi"><p style={{ fontWeight: 800 }}>Viajes compartidos por mes</p><Barras color="#159A6C" datos={[{ k: 'Ago', v: 5120 }, { k: 'Sep', v: 6480 }, { k: 'Oct', v: 7915 }, { k: 'Nov', v: 9340 }]} /></div>
        <div className="kpi"><p style={{ fontWeight: 800 }}>Hora de llegada al campus</p><Barras datos={[{ k: '6:00', v: 640 }, { k: '6:30', v: 1820 }, { k: '7:00', v: 2410 }, { k: '7:30', v: 1260 }, { k: '8:00', v: 2950 }]} /></div>
      </div>
      <p className="muted" style={{ fontSize: 13 }}>Cifras de ejemplo para la demo.</p>
    </>
  );
}

function Envios() {
  const { estado } = useStore();
  return (
    <>
      <Titulo eyebrow="MandaTegus Empresas" titulo="Entregas diarias" />
      <p className="muted" style={{ marginTop: -12, maxWidth: 760, lineHeight: 1.5 }}>Lo que la organización recibe todos los días: pan para el comedor, insumos de cafeterías, medicamentos o la correspondencia entre facultades. Un socio que ya pasa por el proveedor a esa hora lo trae, con foto y código de recibido.</p>
      <div className="tabla-caja">
        <table>
          <thead><tr><th>Recibe</th><th>Qué</th><th>De</th><th>Cuándo</th><th>Socio</th><th>Hoy</th></tr></thead>
          <tbody>
            {RUTINAS.map((r) => (
              <tr key={r.id}>
                <td style={{ fontWeight: 800 }}>{r.empresa}</td><td>{r.que}</td><td className="muted">{r.proveedor}</td><td>{r.dias}, {r.hora}</td><td>{r.socio}</td>
                <td><span className="estado" style={{ background: r.estado.startsWith('Entregado') ? '#0F3D2C' : '#1A2A44', color: r.estado.startsWith('Entregado') ? '#5FD3A6' : '#8DB8F2' }}>{r.estado}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Titulo eyebrow="MandaTegus" titulo="HoneySpots" />
      <p className="muted" style={{ marginTop: -12, maxWidth: 760, lineHeight: 1.5 }}>Casilleros inteligentes donde los socios dejan los paquetes y la gente los recoge cuando quiere con su código de retiro. Su seguridad la maneja SecureBike con el mismo hardware de las estaciones: controlador ESP32, cerraduras solenoide, sensores de bloqueo y de presencia, router, UPS y gabinete metálico.</p>
      <div className="kpis">
        {HONEYSPOTS.map((h) => (
          <div key={h.id} className="kpi">
            <span style={{ fontWeight: 800, color: '#F5F1E8' }}>{h.nombre}</span>
            <span className="muted" style={{ fontSize: 13 }}>{h.zona} · {h.horario}</span>
            <b>{h.total - h.libres}<span className="muted" style={{ fontSize: 16 }}> / {h.total}</span></b>
            <span className="muted" style={{ fontSize: 13 }}>casilleros ocupados</span>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {[
          { grave: true, icono: 'warn', hora: '8:41 a. m.', titulo: 'Puerta del casillero 6 forzada en el HoneySpot Portón principal', detalle: 'El sensor de bloqueo detectó apertura sin código. Alarma encendida y seguridad del campus avisada.' },
          { grave: false, icono: 'clock', hora: '8:15 a. m.', titulo: 'Casillero 21 abierto más de 2 minutos en Torre Metrópolis', detalle: 'Se avisó a quien retiró. Si no se cierra en 5 minutos, va un técnico.' },
          { grave: false, icono: 'bolt', hora: '5:55 a. m.', titulo: 'Corte de luz en HoneySpot Col. Kennedy', detalle: 'El UPS mantiene las cerraduras cerradas y la conexión activa.' },
        ].map((a) => (
          <div key={a.titulo} className="item" style={{ alignItems: 'flex-start', border: a.grave ? '1.5px solid #E2725B' : 0 }}>
            <Icon name={a.icono} size={22} color={a.grave ? '#E2725B' : '#F2C060'} weight="bold" />
            <div style={{ flex: 1 }}><b>{a.titulo}</b><small>{a.detalle}</small></div>
            <span className="muted" style={{ fontSize: 13, fontWeight: 700 }}>{a.hora}</span>
          </div>
        ))}
      </div>
      <Titulo eyebrow="MandaTegus" titulo="Envíos sueltos" />
      <div className="tabla-caja">
        <table>
          <thead><tr><th>Código</th><th>Paquete</th><th>Destino</th><th>Estado</th><th>Seguimiento</th></tr></thead>
          <tbody>
            {[...estado.envios, { codigo: 'MT-3310', descripcion: 'Libros de cálculo', destino: 'UNAH, Edificio F1', estado: 'Entregado' }, { codigo: 'MT-2954', descripcion: 'Pastel de cumpleaños', destino: 'Col. Kennedy', estado: 'Entregado' }].map((e) => (
              <tr key={e.codigo}>
                <td style={{ fontWeight: 800 }}>{e.codigo}</td><td>{e.descripcion}</td><td className="muted">{e.destino}</td>
                <td><span className="estado" style={{ background: e.estado === 'Entregado' ? '#0F3D2C' : '#1A2A44', color: e.estado === 'Entregado' ? '#5FD3A6' : '#8DB8F2' }}>{e.estado}</span></td>
                <td><a href={`/envio/${e.codigo}`} target="_blank" rel="noreferrer" style={{ color: '#8DB8F2', fontWeight: 700 }}>Abrir enlace</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function ColmenaGrupal() {
  const max = COLMENAS_GRUPALES[0].panales;
  return (
    <>
      <Titulo eyebrow="Tu colmena" titulo="Facultades con más panales" />
      <div className="tarjeta" style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: 24 }}>
        {COLMENAS_GRUPALES.map((c, i) => (
          <div key={c.nombre}>
            <div className="fila" style={{ justifyContent: 'space-between', fontWeight: 700 }}><span>{i + 1}. {c.nombre}</span><span style={{ color: '#F2C060' }}>{c.panales} panales</span></div>
            <div style={{ marginTop: 8, height: 12, borderRadius: 6, background: '#2A2622' }}><div style={{ width: `${(c.panales / max) * 100}%`, height: '100%', borderRadius: 6, background: i === 0 ? '#F2C060' : '#5A5348' }} /></div>
          </div>
        ))}
      </div>
      <p className="muted" style={{ fontSize: 13 }}>Las facultades compiten por panales completos. Premio del mes patrocinado por un aliado.</p>
    </>
  );
}


export default function Panel() {
  return (
    <div className="panel">
      <aside className="panel-menu">
        <div className="fila" style={{ gap: 10, padding: '4px 8px 18px' }}>
          <svg width="34" height="39" viewBox="0 0 64 74" aria-hidden="true"><polygon points="32,2 62,19 62,55 32,72 2,55 2,19" fill="#F2C060" /><polygon points="32,18 47,26.5 47,47.5 32,56 17,47.5 17,26.5" fill="#121212" /></svg>
          <div><b style={{ font: '800 20px var(--titulo)' }}>HIVE</b><p className="muted" style={{ fontSize: 12 }}>Consola de organizaciones</p></div>
        </div>
        {MENU.map(([ruta, txt, ico]) => (
          <NavLink key={ruta} to={`/panel/${ruta}`} className={({ isActive }) => (isActive ? 'activo' : '')}>
            <Icon name={ico} size={20} /> <span style={{ whiteSpace: 'nowrap' }}>{txt}</span>
          </NavLink>
        ))}
        <a href="/" style={{ marginTop: 'auto' }}><Icon name="back" size={20} /> Volver a la demo</a>
      </aside>
      <main className="panel-cuerpo">
        <Routes>
          <Route index element={<Navigate to="resumen" replace />} />
          <Route path="resumen" element={<Resumen />} />
          <Route path="miembros" element={<Miembros />} />
          <Route path="estaciones" element={<Estaciones />} />
          <Route path="movilidad" element={<Movilidad />} />
          <Route path="envios" element={<Envios />} />
          <Route path="colmena" element={<ColmenaGrupal />} />
        </Routes>
        <p style={{ fontSize: 12, color: '#5A5348' }}>Beesness · {Object.values(SERVICIOS).map((s) => s.nombre).join(' · ')} · SecureBike · HIVE · Demo visual</p>
      </main>
    </div>
  );
}
