import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { ALIADOS, ESTACIONES, PORTON, RUTA_VIAJE, SERVICIOS } from '../data';
import Mapa from '../components/Mapa';
import { BotonesMapa, LogoServicio, PinAliado, PinMovil, PinPunto, Banner } from '../components/Comunes';
import Icon from '../components/Icon';

const DURACION = 9000;

export default function MueveTegus() {
  const { estado, dispatch } = useStore();
  const nav = useNavigate();
  const [fase, setFase] = useState('listo'); // listo · viajando · llegaste
  const [t, setT] = useState(0);
  const raf = useRef(0);
  const tieneUBike = estado.servicios.includes('ubike');

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const iniciar = () => {
    setFase('viajando');
    const t0 = performance.now();
    const paso = (ahora) => {
      const p = Math.min(1, (ahora - t0) / DURACION);
      setT(p);
      if (p < 1) raf.current = requestAnimationFrame(paso);
      else {
        setFase('llegaste');
        dispatch({ type: 'uso', svc: 'muevetegus' });
      }
    };
    raf.current = requestAnimationFrame(paso);
  };

  const marcadores = useMemo(() => [
    { id: 'origen', lngLat: RUTA_VIAJE[0], nodo: <PinPunto color="#F5F1E8" /> },
    { id: 'porton', lngLat: PORTON.lngLat, nodo: <PinPunto color="#F2C060" />, etiqueta: 'Portón principal' },
    ...ALIADOS.filter((a) => a.tipo === 'Gasolinera').map((a) => ({ id: a.id, lngLat: a.lngLat, nodo: <PinAliado icono={a.icono} />, etiqueta: `${a.marca}: ${a.beneficio}` })),
  ], []);
  const movil = useMemo(() => ({ clave: 'carro', nodo: <PinMovil icono="car" color={SERVICIOS.muevetegus.color} /> }), []);

  const minutos = Math.max(0, Math.round(18 * (1 - t)));
  const bicisPorton = ESTACIONES.find((e) => e.id === 'porton').bicis;

  const seguirEnUBike = () => {
    if (!tieneUBike) dispatch({ type: 'servicios', lista: [...estado.servicios, 'ubike'] });
    nav('/app/ubike?desde=muevetegus');
  };

  return (
    <div className="pantalla" style={{ padding: 0, gap: 0 }}>
      <div style={{ position: 'relative' }}>
        <Mapa centro={[-87.1545, 14.0778]} zoom={14.6} encuadre={RUTA_VIAJE} ruta={RUTA_VIAJE} progreso={t} movil={movil} colorRuta={SERVICIOS.muevetegus.color} marcadores={marcadores} altura={360} />
        <div style={{ position: 'absolute', left: 14, right: 14, top: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', pointerEvents: 'none' }}>
          <div className="fila" style={{ gap: 8, padding: '6px 14px 6px 6px', borderRadius: 999, background: 'rgba(18,18,18,.88)', pointerEvents: 'auto' }}>
            <LogoServicio id="muevetegus" tam={30} />
            <b style={{ font: '700 17px var(--titulo)' }}>MueveTegus</b>
          </div>
          <div style={{ pointerEvents: 'auto' }}><BotonesMapa /></div>
        </div>
      </div>

      <div className="hoja">
        <div className="agarre" />
        {fase === 'listo' && (
          <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <p className="etiqueta" style={{ color: '#5FD3A6' }}>Tu viaje de hoy · 6:40 a. m.</p>
              <h1 style={{ fontSize: 24, marginTop: 6 }}>Colonia Kennedy → UNAH</h1>
              <p className="muted" style={{ marginTop: 6 }}>Conductor verificado: Carlos M. · Toyota Yaris gris · 3 pasajeros</p>
            </div>
            <div className="tarjeta" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8, textAlign: 'center', padding: 12 }}>
              <div><b style={{ font: '800 20px var(--titulo)' }}>L 45</b><p className="muted" style={{ fontSize: 12 }}>tu parte</p></div>
              <div><b style={{ font: '800 20px var(--titulo)' }}>9.4 km</b><p className="muted" style={{ fontSize: 12 }}>distancia</p></div>
              <div><b style={{ font: '800 20px var(--titulo)' }}>18 min</b><p className="muted" style={{ fontSize: 12 }}>estimado</p></div>
            </div>
            <p className="muted" style={{ fontSize: 13, lineHeight: 1.4 }}>Costo real del viaje: L 135 de gasolina y desgaste, dividido entre 3. Nadie paga más que el costo.</p>
            <button type="button" className="btn btn-verde" onClick={iniciar}><Icon name="nav" size={20} weight="bold" /> Iniciar viaje</button>
          </div>
        )}

        {fase === 'viajando' && (
          <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <p className="etiqueta" style={{ color: '#5FD3A6' }}>En camino</p>
            <div className="fila" style={{ justifyContent: 'space-between' }}>
              <h1 style={{ fontSize: 24 }}>Llegas al portón en</h1>
              <b style={{ font: '800 34px var(--titulo)', color: '#5FD3A6' }}>{minutos} min</b>
            </div>
            <div style={{ height: 8, borderRadius: 4, background: '#3A352F', overflow: 'hidden' }}><div style={{ width: `${t * 100}%`, height: '100%', background: SERVICIOS.muevetegus.color }} /></div>
            <p className="muted" style={{ fontSize: 14 }}>Compartiendo el viaje con 3 personas verificadas por HIVE</p>
          </div>
        )}

        {fase === 'llegaste' && (
          <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="fila"><Icon name="check" size={26} color="#5FD3A6" weight="fill" /><h1 style={{ fontSize: 22 }}>Llegaste al portón</h1></div>
            <div style={{ background: '#F2C060', color: '#121212', borderRadius: 22, padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="fila" style={{ gap: 10 }}>
                <img src="/img/ubike.png" alt="" style={{ width: 34, height: 38, objectFit: 'contain' }} />
                <p style={{ font: '800 13px var(--texto)', letterSpacing: '.1em', textTransform: 'uppercase' }}>Siguiente tramo</p>
              </div>
              <p style={{ font: '700 19px/1.3 var(--titulo)' }}>Hay {bicisPorton} bicis disponibles. ¿Seguimos en UBike hasta el B2?</p>
              <div className="fila" style={{ gap: 10 }}>
                <button type="button" className="btn btn-oscuro" style={{ flex: 1 }} onClick={seguirEnUBike}>{tieneUBike ? 'Tomar una bici' : 'Activar UBike'}</button>
                <button type="button" className="btn" style={{ border: '1.5px solid #121212', background: 'transparent', color: '#121212' }} onClick={() => { setFase('listo'); setT(0); }}>Ahora no</button>
              </div>
            </div>
            <p className="muted" style={{ fontSize: 13 }}>Este viaje cuenta para tu racha de hoy.</p>
          </div>
        )}

        <Banner />

        <Link to="/app/gana" className="item" style={{ background: '#2A2622' }}>
          <Icon name="coins" size={22} color="#5FD3A6" weight="bold" />
          <div style={{ flex: 1 }}><b>¿Manejas? Gana con Beesness</b><small>Tus ganancias y rendimiento por llenado</small></div>
          <Icon name="arrow" size={18} color="#8F877A" />
        </Link>
      </div>
    </div>
  );
}
