import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../store';
import { B2, ESTACIONES, RUTA_CAMPUS, SERVICIOS } from '../data';
import Mapa from '../components/Mapa';
import { BotonesMapa, LogoServicio, PinEstacion, PinMovil, SugerenciaEnApp, EncabezadoApp, useAtras } from '../components/Comunes';
import Icon from '../components/Icon';
import RuedaHora from '../components/RuedaHora';
import { hora12 } from '../components/Comunes';

const DURACION = 8000;

export default function UBike() {
  const { estado, dispatch } = useStore();
  const [params] = useSearchParams();
  const desdeMT = params.get('desde') === 'muevetegus';
  const edificioParam = params.get('edificio');
  const [pasos, setPasos] = useState(0);
  const [entrando, setEntrando] = useState(false);
  const [cuandoRes, setCuandoRes] = useState('ahora'); // ahora · despues
  const [horaRes, setHoraRes] = useState('07:00');
  const [recienRes, setRecienRes] = useState(null);
  // Reservas de UBike (incluye las hechas desde MueveTegus)
  const misReservas = estado.reservasUB;
  const [usando, setUsando] = useState(null); // reserva que se está usando; se libera al anclar la bici
  const usandoRef = useRef(null);
  usandoRef.current = usando;
  const reservar = () => {
    const ahora = new Date(); const en15 = new Date(ahora.getTime() + 15 * 60000);
    const hasta = cuandoRes === 'ahora' ? en15.toLocaleTimeString('es-HN', { hour: 'numeric', minute: '2-digit' }) : hora12(horaRes, 10);
    const r = { id: 'ub' + Date.now(), estacion: sel, bici: 'UB-0' + (231 + Math.floor(Math.random() * 60)), anclaje: 2 + Math.floor(Math.random() * 5), cuando: cuandoRes === 'ahora' ? `Guardada hasta las ${hasta}` : `Para las ${hora12(horaRes)} · se guarda hasta las ${hasta}` };
    dispatch({ type: 'reservaUB', reserva: r });
    setRecienRes(r.id);
    setVerLibre(false);
    setFase('mapa');
  };
  const [verLibre, setVerLibre] = useState(false); // con reserva, ver también las bicis libres
  const miReserva = misReservas[0];
  const [edifViaje, setEdifViaje] = useState(null);
  const edificio = edifViaje || miReserva?.edificio || edificioParam || 'B2';
  // Cancelar una reserva; si venía de MueveTegus, también se quita de ese viaje
  const cancelarReserva = (r) => {
    dispatch({ type: 'quitarReservaUB', id: r.id });
    if (r.id.startsWith('mt-')) {
      const m = estado.reservasMT.find((x) => x.id === r.id.slice(3));
      if (m) dispatch({ type: 'reservaMT', reserva: { ...m, bici: null } });
    }
    setRecienRes(null);
  };
  useEffect(() => { if (miReserva && !verLibre) setSel(miReserva.estacion); }, [miReserva?.id, verLibre]);
  const usarReserva = (r) => {
    setSel(r.estacion); setRecienRes(null); setUsando(r.id); setEdifViaje(r.edificio || null);
    escanear();
  };
  const [sel, setSel] = useState('porton');
  const [fase, setFase] = useState('mapa'); // mapa · escaneando · pedaleando · anclar · verificando · terminado
  const [t, setT] = useState(0);
  const raf = useRef(0);
  const temp = useRef([]);
  useEffect(() => () => { cancelAnimationFrame(raf.current); temp.current.forEach(clearTimeout); }, []);

  const estacion = ESTACIONES.find((e) => e.id === sel);
  const marcadores = useMemo(() => ESTACIONES.map((e) => ({
    id: e.id, lngLat: e.lngLat, etiqueta: `Estación ${e.nombre}: ${e.bicis} bicis`,
    nodo: <PinEstacion bicis={e.bicis} activo={e.id === sel} />, onClick: () => setSel(e.id),
  })), [sel]);
  const movil = useMemo(() => ({ clave: 'bici', nodo: <PinMovil icono="bike" color={SERVICIOS.ubike.color} tinta="#121212" /> }), []);

  const escanear = () => {
    setFase('escaneando');
    temp.current.push(setTimeout(() => pedalear(), 2600)); // al validar el QR la bici se libera y el recorrido empieza solo
  };
  const pedalear = () => {
    setFase('pedaleando');
    const t0 = performance.now();
    const paso = (ahora) => {
      const p = Math.min(1, (ahora - t0) / DURACION);
      setT(p);
      if (p < 1) raf.current = requestAnimationFrame(paso);
      else {
        setFase('anclar');
        // La persona mete la bici; la estación la detecta sola (en la demo, unos segundos después)
        temp.current.push(setTimeout(() => setEntrando(true), 2200));
        temp.current.push(setTimeout(anclar, 3400));
      }
    };
    raf.current = requestAnimationFrame(paso);
  };
  // El recorrido termina cuando la estación confirma que la bici quedó anclada
  const anclar = () => {
    setFase('verificando');
    setPasos(0);
    [700, 1400, 2100].forEach((ms, i) => temp.current.push(setTimeout(() => setPasos(i + 1), ms)));
    temp.current.push(setTimeout(() => {
      const conectado = desdeMT && estado.ultimoUso?.svc === 'muevetegus' && Date.now() - estado.ultimoUso.t < 30 * 60 * 1000;
      setFase('terminado');
      dispatch({ type: 'uso', svc: 'ubike', conectado });
      // Bici anclada: la reserva termina y UBike vuelve a la normalidad
      if (usandoRef.current) {
        const r = estado.reservasUB.find((x) => x.id === usandoRef.current);
        if (r) cancelarReserva(r);
      }
      setUsando(null);
    }, 2900));
  };
  const listo = () => { setFase('mapa'); setT(0); setSel('porton'); setEntrando(false); setEdifViaje(null); };

  useAtras(() => {
    if (fase === 'terminado') { listo(); return true; }
    if (fase === 'reservar') { setFase('mapa'); return true; }
    if (fase === 'mapa' && miReserva && verLibre) { setVerLibre(false); return true; }
    return ['escaneando', 'pedaleando', 'anclar', 'verificando'].includes(fase);
  });
  const enRuta = ['pedaleando', 'anclar', 'verificando', 'terminado'].includes(fase);

  return (
    <div className="pantalla" style={{ padding: 0, gap: 0 }}>
      <div style={{ position: 'relative' }}>
        <Mapa centro={[-87.1637, 14.0855]} zoom={16.2} encuadre={RUTA_CAMPUS.concat(ESTACIONES.map((e) => e.lngLat))}
          ruta={enRuta ? RUTA_CAMPUS : (sel === 'porton' ? RUTA_CAMPUS : null)} progreso={enRuta ? t : 0}
          movil={enRuta ? movil : null} marcadores={marcadores} altura={350} />
        <div style={{ position: 'absolute', left: 14, right: 14, top: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <EncabezadoApp app="ubike" />
          <BotonesMapa />
        </div>
      </div>

      <div className="hoja">
        <div className="agarre" />

        {fase === 'mapa' && miReserva && !verLibre && (() => {
          const r = miReserva;
          const est = ESTACIONES.find((e) => e.id === r.estacion);
          const nueva = recienRes === r.id;
          return (
            <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {nueva && <div className="confirmado" style={{ background: 'linear-gradient(150deg, #3A2E14, #1E1C19 75%)', borderColor: '#F2C060' }}><Icon name="check" size={26} color="#F2C060" weight="fill" /><b style={{ font: '800 17px var(--titulo)' }}>¡Listo! Tu bici quedó reservada</b></div>}
              <div>
                <p className="etiqueta" style={{ color: '#F2C060' }}>Tu bici reservada{r.origen ? ` desde ${r.origen}` : ''}</p>
                <h1 style={{ fontSize: 24, marginTop: 6 }}>{est?.nombre}</h1>
                <p className="muted" style={{ marginTop: 4 }}>{r.cuando}</p>
              </div>
              <div className="reserva-bici">
                <div className="fila" style={{ gap: 12 }}>
                  <div className="hex" style={{ width: 46, height: 53, flex: 'none', background: '#121212', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="lock" size={22} color="#F2C060" weight="bold" /></div>
                  <div style={{ flex: 1 }}>
                    <b style={{ display: 'block', font: '800 18px var(--titulo)' }}>Bici {r.bici}</b>
                    <small style={{ display: 'block', fontWeight: 700 }}>Anclaje {r.anclaje} · bloqueada para ti por SecureBike</small>
                  </div>
                </div>
              </div>
              <button type="button" className="btn btn-dorado" onClick={() => usarReserva(r)}><Icon name="qr" size={22} weight="bold" /> Escanear QR de tu bici</button>
              <div className="fila" style={{ justifyContent: 'space-between' }}>
                <button type="button" className="enlace" style={{ color: '#E2725B' }} onClick={() => cancelarReserva(r)}>Cancelar reserva</button>
                <button type="button" className="enlace" onClick={() => setVerLibre(true)}>Ver otras estaciones</button>
              </div>
            </div>
          );
        })()}

        {fase === 'mapa' && (!miReserva || verLibre) && (
          <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {miReserva && <button type="button" className="fila" onClick={() => setVerLibre(false)} style={{ background: 'none', border: 0, color: '#F2C060', padding: 0, gap: 6, fontWeight: 800 }}><Icon name="lock" size={16} weight="bold" /> Volver a tu bici reservada</button>}

            <div className="fila" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p className="etiqueta" style={{ color: '#F2C060' }}>{sel === 'porton' ? 'Estación más cercana' : 'Estación'}</p>
                <h1 style={{ fontSize: 24, marginTop: 6 }}>{estacion.nombre}</h1>
                <p className="muted" style={{ marginTop: 6 }}>{estacion.bicis ? `${estacion.bicis} bicis libres` : 'Sin bicis por ahora'}{sel === 'porton' ? ` · al ${edificio} en 6 min` : ''}</p>
              </div>
              <div style={{ textAlign: 'right' }}><b style={{ font: '800 32px var(--titulo)', color: '#F2C060' }}>{estacion.bicis}</b><p className="muted" style={{ fontSize: 12 }}>bicis</p></div>
            </div>
            <div className="fila" style={{ gap: 10 }}>
              <button type="button" className="btn btn-linea" style={{ flex: 1, color: '#F2C060' }} disabled={!estacion.bicis} onClick={() => setFase('reservar')}><Icon name="calendar" size={20} weight="bold" /> Reservar</button>
              <button type="button" className="btn btn-dorado" style={{ flex: 1.5 }} disabled={!estacion.bicis} onClick={escanear}><Icon name="qr" size={22} weight="bold" /> Escanear QR</button>
            </div>
            <div className="fila" style={{ padding: '12px 14px', borderRadius: 14, background: '#2A2622' }}>
              <span className="pill">ALIADO</span>
              <p style={{ fontSize: 13, color: '#D8D0C2', lineHeight: 1.35 }}>Las bicis de esta estación llevan la marca de Puma</p>
            </div>
            <p style={{ fontSize: 12, color: '#8F877A' }}>Las bicis solo se liberan con una cuenta HIVE verificada. Toca otra estación en el mapa para verla.</p>
            <SugerenciaEnApp />
          </div>
        )}

        {fase === 'reservar' && (
          <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <button type="button" className="fila" onClick={() => setFase('mapa')} style={{ background: 'none', border: 0, color: '#B3AA9B', padding: 0, gap: 6, fontWeight: 700 }}><Icon name="back" size={16} weight="bold" /> Atrás</button>
            <h1 style={{ fontSize: 24 }}>Reservar una bici</h1>
            <div className="item" style={{ background: '#2A2622' }}>
              <Icon name="pin" size={22} color="#F2C060" weight="fill" />
              <div style={{ flex: 1 }}><b>{estacion.nombre}</b><small>{estacion.bicis} bicis libres · toca otra estación en el mapa para cambiarla</small></div>
            </div>
            <div className="segmento" style={{ maxWidth: 'none' }}>
              {[['ahora', 'Ahora', 'Te la guardamos 15 min'], ['despues', 'Más tarde', 'Elige la hora']].map(([id, n, d]) => (
                <button key={id} type="button" className={cuandoRes === id ? 'on' : ''} onClick={() => setCuandoRes(id)}><b style={{ fontSize: 15 }}>{n}</b><small>{d}</small></button>
              ))}
            </div>
            {cuandoRes === 'despues' && <RuedaHora valor={horaRes} onCambio={setHoraRes} />}
            <p className="muted" style={{ fontSize: 13, lineHeight: 1.4 }}>SecureBike bloquea esa bici para que nadie más la tome. Si no llegas 10 minutos después de la hora, se libera para otra persona.</p>
            <button type="button" className="btn btn-dorado" onClick={reservar}><Icon name="lock" size={20} weight="bold" /> Reservar bici</button>
          </div>
        )}

        {fase === 'escaneando' && (
          <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, padding: '6px 0' }}>
            <div style={{ position: 'relative', width: 170, height: 170, borderRadius: 22, border: '3px solid #F2C060', background: '#121212', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="qr" size={110} color="#3A352F" />
              <div style={{ position: 'absolute', left: 10, right: 10, height: 3, background: '#159A6C', boxShadow: '0 0 12px #159A6C', animation: 'barrido 1.1s ease-in-out infinite alternate' }} />
            </div>
            <div className="fila"><Icon name="shield" size={22} color="#8FB0EA" weight="bold" /><b>SecureBike verificando tu cuenta HIVE…</b></div>
          </div>
        )}

        {fase === 'pedaleando' && (
          <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="fila" style={{ gap: 8, padding: '8px 12px', borderRadius: 12, background: '#2B2418' }}><Icon name="unlock" size={18} color="#F2C060" weight="bold" /><span style={{ fontSize: 13, fontWeight: 700 }}>Bici UB-0217 liberada. Tu recorrido empezó.</span></div>
            <p className="etiqueta" style={{ color: '#F2C060' }}>Pedaleando hacia el {edificio}</p>
            <div className="fila" style={{ justifyContent: 'space-between' }}>
              <h1 style={{ fontSize: 24 }}>Llegas en</h1>
              <b style={{ font: '800 34px var(--titulo)', color: '#F2C060' }}>{Math.max(0, Math.round(6 * (1 - t)))} min</b>
            </div>
            <div style={{ height: 8, borderRadius: 4, background: '#3A352F', overflow: 'hidden' }}><div style={{ width: `${t * 100}%`, height: '100%', background: '#F2C060' }} /></div>
            <p className="muted" style={{ fontSize: 14 }}>La bici queda a tu nombre hasta que la anclas en una estación.</p>
          </div>
        )}

        {fase === 'anclar' && (
          <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="fila"><Icon name="pin" size={26} color="#F2C060" weight="fill" /><h1 style={{ fontSize: 22 }}>Llegaste a la estación {edificio}</h1></div>
            <p className="muted" style={{ lineHeight: 1.45 }}>Mete la bici en cualquier anclaje libre. No tienes que tocar nada: la estación reconoce tu bici y cierra el recorrido sola.</p>
            <div className="anclajes" aria-label="Anclajes de la estación">
              {Array.from({ length: 8 }, (_, i) => {
                const libre = i === 4 || i === 6 || i === 7;
                const llega = i === 4 && entrando;
                return <div key={i} className={'anclaje' + (libre && !llega ? ' libre' : '') + (i === 4 && !entrando ? ' sugerido' : '') + (llega ? ' entrando' : '')}><Icon name="bike" size={18} color={libre && !llega ? '#5A5348' : '#121212'} weight="bold" /><span>{i + 1}</span></div>;
              })}
            </div>
            <div className="esperando">
              <span className="punto-vivo" />
              <span>{entrando ? 'Bici detectada en el anclaje 5…' : 'Esperando que la estación detecte tu bici'}</span>
            </div>
          </div>
        )}

        {fase === 'verificando' && (
          <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="fila" style={{ gap: 10 }}><img src="/img/securebike.png" alt="" style={{ width: 34, height: 34, objectFit: 'contain' }} /><b style={{ fontSize: 17 }}>SecureBike está asegurando tu bici</b></div>
            {['El lector del anclaje 5 reconoció la bici UB-0217', 'El sensor de presencia confirmó que está en su lugar', 'La cerradura se cerró y el sensor de bloqueo lo confirmó'].map((txt, i) => (
              <div key={txt} className="fila" style={{ gap: 10, opacity: pasos > i ? 1 : 0.35, transition: 'opacity .3s' }}>
                <Icon name={pasos > i ? 'check' : 'clock'} size={22} color={pasos > i ? '#5FD3A6' : '#8F877A'} weight={pasos > i ? 'fill' : 'regular'} />
                <span style={{ fontWeight: 700, fontSize: 15 }}>{txt}</span>
              </div>
            ))}
          </div>
        )}

        {fase === 'terminado' && (
          <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center' }}>
              <div className="hex pop" style={{ width: 58, height: 66, background: '#F2C060', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="checkSolo" size={30} color="#121212" weight="bold" /></div>
              <h1 style={{ fontSize: 24 }}>Recorrido finalizado con éxito</h1>
              <p className="muted">Bici anclada y asegurada en el {edificio}, anclaje 5</p>
            </div>
            <div className="tarjeta" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8, textAlign: 'center', padding: 12 }}>
              <div><b style={{ font: '800 20px var(--titulo)' }}>6 min</b><p className="muted" style={{ fontSize: 12 }}>en bici</p></div>
              <div><b style={{ font: '800 20px var(--titulo)' }}>12 min</b><p className="muted" style={{ fontSize: 12 }}>ahorrados</p></div>
              <div><b style={{ font: '800 20px var(--titulo)' }}>L 0</b><p className="muted" style={{ fontSize: 12 }}>lo cubre tu U</p></div>
            </div>
            <button type="button" className="btn btn-dorado" onClick={listo}>Listo</button>
          </div>
        )}
      </div>
    </div>
  );
}
