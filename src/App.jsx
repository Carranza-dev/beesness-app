import { useEffect, useState } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useStore } from './store';
import { ORDEN, SERVICIOS } from './data';
import HexCluster from './components/HexCluster';
import { Celebracion } from './components/Comunes';
import Landing from './screens/Landing';
import Telefono from './components/Telefono';
import Entrada from './screens/Entrada';
import Elegir from './screens/Elegir';
import Inicio from './screens/Inicio';
import MueveTegus from './screens/MueveTegus';
import UBike from './screens/UBike';
import MandaTegus from './screens/MandaTegus';
import Colmena from './screens/Colmena';
import Gana from './screens/Gana';
import Perfil from './screens/Perfil';
import EnvioPublico from './screens/EnvioPublico';
import Panel from './panel/Panel';

const PANTALLAS = { muevetegus: MueveTegus, ubike: UBike, mandategus: MandaTegus };

// En PC la app se ve dentro de un teléfono; dentro del marco de la demo o en el celular, a pantalla completa.
function useEnMarco() {
  const [ancho, setAncho] = useState(() => window.innerWidth);
  useEffect(() => {
    const f = () => setAncho(window.innerWidth);
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  const enIframe = window.self !== window.top;
  return !enIframe && ancho > 700;
}

function MovilLayout() {
  const marco = useEnMarco();
  const app = (
    <div className="app">
      <Outlet />
      <Celebracion />
    </div>
  );
  return marco ? <div className="escenario"><Telefono>{app}</Telefono></div> : app;
}

// Exige sesión de HIVE y servicios elegidos
function Protegida({ children }) {
  const { estado } = useStore();
  const loc = useLocation();
  if (!estado.sesion) return <Navigate to={`/app?sig=${encodeURIComponent(loc.pathname)}`} replace />;
  if (!estado.servicios.length) return <Navigate to={`/app/elegir?sig=${encodeURIComponent(loc.pathname)}`} replace />;
  return children;
}

// Pantalla de un servicio con el panal de servicios abajo cuando hay varios
function Servicio() {
  const { svc } = useParams();
  const { estado } = useStore();
  const nav = useNavigate();
  const Pantalla = PANTALLAS[svc];
  if (!Pantalla) return <Navigate to="/app/inicio" replace />;
  if (!estado.servicios.includes(svc)) return <Navigate to="/app/inicio" replace />;
  const varios = estado.servicios.length > 1;
  const lista = ORDEN.filter((id) => estado.servicios.includes(id));
  return (
    <>
      <Pantalla key={svc} />
      {varios && (
        <nav className="panal-nav" aria-label="Servicios" style={{ display: 'flex', justifyContent: 'center' }}>
          <HexCluster servicios={lista} activo={svc} onElegir={(id) => nav(`/app/${id}`)} ancho={360} alto={lista.length > 2 ? 140 : 88} r={28} />
        </nav>
      )}
    </>
  );
}

// Entrada directa a un servicio (ubike.tu-dominio/ubike): esa app sola
function Directa({ svc }) {
  const { estado, dispatch } = useStore();
  const solo = new URLSearchParams(useLocation().search).has('solo') || !estado.sesion;
  useEffect(() => {
    if (solo) dispatch({ type: 'servicios', lista: [svc] });
    else if (!estado.servicios.includes(svc)) dispatch({ type: 'servicios', lista: [...estado.servicios, svc] });
  }, [svc]);
  return <Navigate to={estado.sesion ? `/app/${svc}` : `/app?sig=/app/${svc}&solo=${svc}`} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/demo" element={<Landing presentar />} />
      <Route path="/panel/*" element={<Panel />} />
      <Route path="/envio/:codigo" element={<EnvioPublico />} />
      {Object.keys(SERVICIOS).map((id) => <Route key={id} path={`/${id}`} element={<Directa svc={id} />} />)}
      <Route path="/app" element={<MovilLayout />}>
        <Route index element={<Entrada />} />
        <Route path="elegir" element={<Elegir />} />
        <Route path="inicio" element={<Protegida><Inicio /></Protegida>} />
        <Route path="colmena" element={<Protegida><Colmena /></Protegida>} />
        <Route path="gana" element={<Protegida><Gana /></Protegida>} />
        <Route path="perfil" element={<Protegida><Perfil /></Protegida>} />
        <Route path=":svc" element={<Protegida><Servicio /></Protegida>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

