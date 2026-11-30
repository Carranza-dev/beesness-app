import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { SERVICIOS, ORDEN } from '../data';
import Icon from '../components/Icon';
import Bee from '../components/Bee';

// Página para proyectar la demo desde la PC: la app dentro de un teléfono y accesos a cada parte
export default function Landing() {
  const marco = useRef(null);
  const abrir = (ruta) => { if (marco.current) marco.current.src = `${ruta}${ruta.includes('?') ? '&' : '?'}r=${Date.now()}`; };
  const reiniciar = () => {
    try { localStorage.removeItem('beesness-demo-v1'); } catch { /* sin almacenamiento */ }
    abrir('/app');
  };

  return (
    <div style={{ minHeight: '100%', background: 'radial-gradient(circle at 70% 30%, #221F1A, #0B0B0A 65%)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 'clamp(24px, 5vw, 80px)', padding: 'clamp(20px, 4vw, 48px)' }}>
      <div style={{ flex: '1 1 380px', maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 22 }}>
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
          <Link to="/panel" className="btn" style={{ background: '#0D2547', color: '#F5F1E8', border: '1.5px solid #2E4A7A' }}><Icon name="chart" size={20} /> Panel HIVE para organizaciones</Link>
          <button type="button" className="btn btn-linea" style={{ color: '#B3AA9B' }} onClick={reiniciar}>Reiniciar demo</button>
        </div>
        <div className="fila" style={{ gap: 10, color: '#8F877A', fontSize: 14 }}>
          <Bee size={26} color="#8F877A" /> <span>Beesness · Cada recurso cuenta · Demo visual, sin datos reales</span>
        </div>
      </div>

      <div className="telefono" style={{ flex: 'none' }}>
        <iframe ref={marco} src="/app" title="App de Beesness en un teléfono" />
      </div>
    </div>
  );
}
