import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../store';
import { B2, ESTACIONES, RUTA_CAMPUS, SERVICIOS } from '../data';
import Mapa from '../components/Mapa';
import { BotonesMapa, LogoServicio, PinEstacion, PinMovil, SugerenciaEnApp, EncabezadoApp, useAtras } from '../components/Comunes';
import Icon from '../components/Icon';

const DURACION = 8000;

export default function UBike() {
  const { estado, dispatch } = useStore();
  const [params] = useSearchParams();
  const desdeMT = params.get('desde') === 'muevetegus';
  const edificio = params.get('edificio') || 'B2';
  const [pasos, setPasos] = useState(0);
  const [entrando, setEntrando] = useState(false);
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
    }, 2900));
  };
  const listo = () => { setFase('mapa'); setT(0); setSel('porton'); setEntrando(false); };

  useAtras(() => {
    if (fase === 'terminado') { listo(); return true; }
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

        {fase === 'mapa' && (
          <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="fila" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p className="etiqueta" style={{ color: '#F2C060' }}>{sel === 'porton' ? 'Estación más cercana' : 'Estación'}</p>
                <h1 style={{ fontSize: 24, marginTop: 6 }}>{estacion.nombre}</h1>
                <p className="muted" style={{ marginTop: 6 }}>{estacion.bicis ? `${estacion.bicis} bicis libres` : 'Sin bicis por ahora'}{sel === 'porton' ? ` · al ${edificio} en 6 min` : ''}</p>
              </div>
              <div style={{ textAlign: 'right' }}><b style={{ font: '800 32px var(--titulo)', color: '#F2C060' }}>{estacion.bicis}</b><p className="muted" style={{ fontSize: 12 }}>bicis</p></div>
            </div>
            <button type="button" className="btn btn-dorado" disabled={!estacion.bicis} onClick={escanear}><Icon name="qr" size={22} weight="bold" /> Escanear QR de la bici</button>
            <div className="fila" style={{ padding: '12px 14px', borderRadius: 14, background: '#2A2622' }}>
              <span className="pill">ALIADO</span>
              <p style={{ fontSize: 13, color: '#D8D0C2', lineHeight: 1.35 }}>Las bicis de esta estación llevan la marca de Puma</p>
            </div>
            {desdeMT && sel === 'porton' && <div className="item" style={{ background: '#2B2418' }}><Icon name="lock" size={22} color="#F2C060" weight="bold" /><div style={{ flex: 1 }}><b>Tu bici reservada, UB-0217</b><small>Anclaje 3 del portón, para ir al {edificio}</small></div></div>}
            <p style={{ fontSize: 12, color: '#8F877A' }}>Las bicis solo se liberan con una cuenta HIVE verificada. Toca otra estación en el mapa para verla.</p>
            <SugerenciaEnApp />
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
