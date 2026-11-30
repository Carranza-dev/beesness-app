import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SERVICIOS, ORDEN } from '../data';
import Icon from '../components/Icon';
import Bee from '../components/Bee';
import Telefono from '../components/Telefono';

// Página para proyectar la demo desde la PC: la app dentro de un teléfono y accesos a cada parte
export default function Landing({ presentar = false }) {
  const marco = useRef(null);
  const [presentando, setPresentando] = useState(presentar);

  // Modo presentación: solo el teléfono, a pantalla completa. Esc o doble clic en el fondo para salir.
  const entrar = () => {
    setPresentando(true);
    document.documentElement.requestFullscreen?.().catch(() => {});
  };
  const salir = () => {
    setPresentando(false);
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  };
  useEffect(() => {
    const alCambiar = () => { if (!document.fullscreenElement && !presentar) setPresentando(false); };
    const tecla = (e) => { if (e.key === 'Escape') salir(); };
    document.addEventListener('fullscreenchange', alCambiar);
    window.addEventListener('keydown', tecla);
    return () => { document.removeEventListener('fullscreenchange', alCambiar); window.removeEventListener('keydown', tecla); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [rol, setRol] = useState(null); // null: cada app pregunta; si se elige aquí, se aplica a todas
  const [ruta, setRuta] = useState('/app');
  const abrir = (r, conRol = rol) => {
    setRuta(r);
    const inicio = r.startsWith('/app/') ? 'inicio=1&' : '';
    if (marco.current) marco.current.src = `${r}${r.includes('?') ? '&' : '?'}${inicio}${conRol ? `rol=${conRol}&` : ''}r=${Date.now()}`;
  };
  const cambiarRol = (r) => {
    setRol(r);
    let actual = ruta;
    try { actual = marco.current.contentWindow.location.pathname || ruta; } catch { /* sin acceso al marco */ }
    abrir(actual, r);
  };
  const reiniciar = () => {
    try { localStorage.removeItem('beesness-demo-v4'); } catch { /* sin almacenamiento */ }
    setRol(null);
    abrir('/app', null);
  };

  return (
    <div className={presentando ? 'presentando' : ''} onDoubleClick={(e) => { if (presentando && e.target === e.currentTarget) salir(); }}
      style={{ minHeight: '100%', background: 'radial-gradient(circle at 70% 30%, #221F1A, #0B0B0A 65%)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 'clamp(24px, 5vw, 80px)', padding: 'clamp(20px, 4vw, 48px)' }}>
      <div className="landing-texto" style={{ flex: '1 1 380px', maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 22 }}>
        <img src="/img/beesness.png" alt="Beesness" style={{ width: 130, height: 101, objectFit: 'contain' }} />
        <h1 style={{ font: '800 clamp(40px, 5vw, 64px)/1 var(--titulo)', letterSpacing: '-.02em' }}>Un panal, <span style={{ color: '#F2C060' }}>cinco negocios.</span></h1>
        <p className="muted" style={{ fontSize: 19, lineHeight: 1.5 }}>MueveTegus, UBike y MandaTegus se descargan como apps separadas y comparten una sola cuenta HIVE. SecureBike y HIVE se manejan desde el panel de organizaciones.</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p className="etiqueta">Ver las apps como</p>
          <div className="segmento" role="radiogroup" aria-label="Tipo de cuenta">
            {[['usuario', 'Usuario', 'Pasajero y cliente'], ['socio', 'Socio', 'Conductor y repartidor']].map(([id, n, d]) => (
              <button key={id} type="button" role="radio" aria-checked={rol === id} className={rol === id ? 'on' : ''} onClick={() => cambiarRol(id)}>
                <b>{n}</b><small>{d}</small>
              </button>
            ))}
          </div>
          <p className="etiqueta" style={{ marginTop: 6 }}>Abrir en el teléfono</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button type="button" className="btn btn-dorado" onClick={() => abrir('/app')}><Icon name="grid" size={20} weight="bold" /> Pantalla de inicio</button>
            {ORDEN.map((id) => (
              <button key={id} type="button" className="btn btn-linea" style={{ color: SERVICIOS[id].claro }} onClick={() => abrir(`/app/${id}`)}>{SERVICIOS[id].nombre}</button>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button type="button" className="btn btn-dorado" onClick={entrar}><Icon name="present" size={20} weight="bold" /> Presentar</button>
          <Link to="/panel" className="btn" style={{ background: '#0D2547', color: '#F5F1E8', border: '1.5px solid #2E4A7A' }}><Icon name="chart" size={20} /> Panel HIVE para organizaciones</Link>
          <button type="button" className="btn btn-linea" style={{ color: '#B3AA9B' }} onClick={reiniciar}>Reiniciar demo</button>
        </div>
        <div className="fila" style={{ gap: 10, color: '#8F877A', fontSize: 14 }}>
          <Bee size={26} color="#8F877A" /> <span>Beesness · Cada recurso cuenta · Demo visual, sin datos reales</span>
        </div>
      </div>

      <Telefono margen={presentando ? 16 : 48} onInicio={() => abrir('/app')}>
        <iframe ref={marco} src="/app" title="Apps de Beesness en un teléfono" />
      </Telefono>
    </div>
  );
}
