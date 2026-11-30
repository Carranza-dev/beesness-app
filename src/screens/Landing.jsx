import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SERVICIOS, ORDEN } from '../data';
import Icon from '../components/Icon';
import Bee from '../components/Bee';
import Telefono from '../components/Telefono';
import { AppIcono } from '../components/Comunes';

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
        <p className="etiqueta" style={{ color: '#F2C060', letterSpacing: '.16em' }}>Movilidad compartida en Tegucigalpa</p>
        <h1 style={{ font: '800 clamp(42px, 5vw, 68px)/1.02 var(--titulo)', letterSpacing: '-.025em' }}>
          Tu próximo viaje <span style={{ color: '#F2C060' }}>ya va para allá.</span>
        </h1>
        <p className="muted" style={{ fontSize: 19, lineHeight: 1.55, maxWidth: 520 }}>
          Cada día salen carros con asientos libres, hay bicis esperando en el campus y gente que ya pasa por donde va tu paquete. Beesness te conecta con todo eso y pagas solo lo justo.
        </p>
        <div className="landing-apps">
          {ORDEN.map((id) => (
            <div key={id} className="landing-app">
              <AppIcono id={id} tam={46} />
              <div><b>{SERVICIOS[id].nombre}</b><small>{{ muevetegus: 'Comparte el carro y divide el costo real', ubike: 'Del portón a tu edificio en 6 minutos', mandategus: 'Tu paquete viaja con alguien que ya iba' }[id]}</small></div>
            </div>
          ))}
        </div>
        <div className="confianza">
          <span><Icon name="shield" size={16} weight="fill" /> Personas verificadas</span>
          <span><Icon name="coins" size={16} weight="fill" /> Sin pagar de más</span>
          <span><Icon name="lock" size={16} weight="fill" /> Bicis y casilleros con SecureBike</span>
        </div>
        <div>
          <button type="button" className="btn btn-dorado" style={{ padding: '16px 26px', fontSize: 17 }} onClick={entrar}><Icon name="present" size={20} weight="bold" /> Presentar</button>
        </div>
        <div className="fila" style={{ gap: 10, color: '#8F877A', fontSize: 14 }}>
          <Bee size={26} color="#8F877A" /> <span>Beesness · Cada recurso cuenta</span>
        </div>
      </div>

      <Telefono margen={presentando ? 16 : 48} onInicio={() => abrir('/app')}>
        <iframe ref={marco} src="/app" title="Apps de Beesness en un teléfono" />
      </Telefono>
    </div>
  );
}
