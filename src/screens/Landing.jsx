import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SERVICIOS, ORDEN } from '../data';
import Icon from '../components/Icon';
import Bee from '../components/Bee';
import Telefono from '../components/Telefono';
import Escena from '../components/Escena';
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
    <div className={'landing' + (presentando ? ' presentando' : '')} onDoubleClick={(e) => { if (presentando && e.target === e.currentTarget) salir(); }}>
      {presentando && <Escena />}
      <div className="landing-texto">
        <div className="landing-marca">
          <Bee size={38} color="#F2C060" />
          <span>Beesness</span>
        </div>

        <div className="landing-bloque">
          <p className="landing-eyebrow"><span /> Movilidad compartida en Tegucigalpa</p>
          <h1 className="landing-h1"><span>Si la ciudad se mueve,</span> <em>que se mueva con vos.</em></h1>
          <p className="landing-sub">Todos los días salen carros con asientos vacíos, hay bicis esperando en el campus y gente que ya pasa por donde va tu paquete. Beesness lo conecta todo: compartís el camino y pagás solo tu parte.</p>
        </div>

        <div className="landing-apps">
          {ORDEN.map((id) => (
            <div key={id} className="landing-app" style={{ '--c': SERVICIOS[id].color }}>
              <AppIcono id={id} tam={42} />
              <b>{SERVICIOS[id].nombre}</b>
              <small>{{ muevetegus: 'Compartí el carro y dividí el costo real', ubike: 'Del portón a tu edificio en 6 minutos', mandategus: 'Tu paquete viaja con alguien que ya iba' }[id]}</small>
            </div>
          ))}
        </div>

        <div className="landing-accion">
          <button type="button" className="btn btn-dorado landing-cta" onClick={entrar}><Icon name="present" size={20} weight="bold" /> Presentar</button>
          <div className="confianza">
            <span><Icon name="shield" size={15} weight="fill" /> Personas verificadas</span>
            <span><Icon name="coins" size={15} weight="fill" /> Sin pagar de más</span>
            <span><Icon name="lock" size={15} weight="fill" /> Protegido con SecureBike</span>
          </div>
        </div>

        <p className="landing-firma"><Bee size={22} color="#6B645A" /> Cada recurso cuenta</p>
      </div>

      <Telefono margen={presentando ? 16 : 48} onInicio={() => abrir('/app')}>
        <iframe ref={marco} src="/app" title="Apps de Beesness en un teléfono" />
      </Telefono>
    </div>
  );
}
