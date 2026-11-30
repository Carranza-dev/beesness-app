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

  const abrir = (ruta) => { if (marco.current) marco.current.src = `${ruta}${ruta.includes('?') ? '&' : '?'}r=${Date.now()}`; };
  const reiniciar = () => {
    try { localStorage.removeItem('beesness-demo-v1'); } catch { /* sin almacenamiento */ }
    abrir('/app');
  };

  return (
    <div className={presentando ? 'presentando' : ''} onDoubleClick={(e) => { if (presentando && e.target === e.currentTarget) salir(); }}
      style={{ minHeight: '100%', background: 'radial-gradient(circle at 70% 30%, #221F1A, #0B0B0A 65%)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 'clamp(24px, 5vw, 80px)', padding: 'clamp(20px, 4vw, 48px)' }}>
      <div className="landing-texto" style={{ flex: '1 1 380px', maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 22 }}>
        <img src="/img/beesness.png" alt="Beesness" style={{ width: 130, height: 101, objectFit: 'contain' }} />
        <h1 style={{ font: '800 clamp(40px, 5vw, 64px)/1 var(--titulo)', letterSpacing: '-.02em' }}>Un panal, <span style={{ color: '#F2C060' }}>cinco negocios.</span></h1>
        <p className="muted" style={{ fontSize: 19, lineHeight: 1.5 }}>MueveTegus, UBike y MandaTegus comparten una sola cuenta HIVE. SecureBike y HIVE se manejan desde el panel de organizaciones.</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p className="etiqueta">Abrir en el teléfono</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button type="button" className="btn btn-dorado" onClick={() => abrir('/app?todos=1')}><Icon name="hex" size={20} weight="bold" /> App completa</button>
            {ORDEN.map((id) => (
              <button key={id} type="button" className="btn btn-linea" style={{ color: SERVICIOS[id].claro }} onClick={() => abrir(`/${id}?solo=1`)}>Solo {SERVICIOS[id].nombre}</button>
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

      <Telefono margen={presentando ? 16 : 48}>
        <iframe ref={marco} src="/app" title="App de Beesness en un teléfono" />
      </Telefono>
    </div>
  );
}
