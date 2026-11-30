import { useEffect, useState } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useStore } from './store';
import { APP_ROLES, SERVICIOS } from './data';
import { AnuncioFijo, Celebracion } from './components/Comunes';
import Landing from './screens/Landing';
import Telefono from './components/Telefono';
import Entrada, { Continuar } from './screens/Entrada';
import Hogar, { Splash } from './screens/Hogar';
import Cuenta, { Bienvenida, RolApp } from './screens/Cuenta';
import Inicio from './screens/Inicio';
import MueveTegus from './screens/MueveTegus';
import UBike from './screens/UBike';
import MandaTegus from './screens/MandaTegus';
import Colmena from './screens/Colmena';
import Gana from './screens/Gana';
import Beneficios from './screens/Beneficios';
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

// ?rol=socio o ?rol=usuario desde la página de la demo
function RolDesdeEnlace() {
  const { dispatch } = useStore();
  const { search } = useLocation();
  useEffect(() => {
    const rol = new URLSearchParams(search).get('rol');
    if (rol === 'socio' || rol === 'usuario') dispatch({ type: 'rolTodas', rol });
  }, [search]);
  return null;
}

function MovilLayout() {
  const marco = useEnMarco();
  const nav = useNavigate();
  const { pathname } = useLocation();
  const app = (
    <div className={'app' + (pathname.startsWith('/app/mandategus') ? ' tema-manda' : '')}>
      <RolDesdeEnlace />
      <Outlet />
      <Celebracion />
    </div>
  );
  return marco ? <div className="escenario"><Telefono onInicio={() => nav('/app')}>{app}</Telefono></div> : app;
}

// Pantallas que necesitan la cuenta HIVE completa
function Protegida({ children }) {
  const { estado } = useStore();
  if (!estado.sesion || !estado.lugar) return <Navigate to="/app" replace />;
  return children;
}

// Cada servicio es su propia app: bienvenida, cuenta HIVE compartida y luego la app
function Puerta() {
  const { svc } = useParams();
  const { estado, dispatch } = useStore();
  const loc = useLocation();
  const abiertaDesdeInicio = !!loc.state?.splash || new URLSearchParams(loc.search).has('inicio');
  const [splash, setSplash] = useState(abiertaDesdeInicio);
  const [desdeInicio] = useState(abiertaDesdeInicio); // se abrió desde la pantalla de inicio o desde la página de la demo
  useEffect(() => {
    if (!splash) return undefined;
    const t = setTimeout(() => setSplash(false), 1000);
    return () => clearTimeout(t);
  }, [splash]);
  const valido = !!PANTALLAS[svc];
  const instalada = estado.servicios.includes(svc);
  useEffect(() => { if (valido && !instalada) dispatch({ type: 'instalar', svc }); }, [svc, valido, instalada]);
  if (!valido) return <Navigate to="/app" replace />;
  if (splash) return <Splash app={svc} />;
  // La bienvenida con la familia de apps sale la primera vez que se abre la app desde la pantalla de inicio
  if (!estado.bienvenidas.includes(svc) && (desdeInicio || !estado.sesion)) return <Bienvenida app={svc} />;
  if (!estado.sesion) return <Entrada app={svc} />;
  if (!estado.lugar) return <Cuenta />;
  // La primera vez desde la pantalla de inicio pide continuar con la cuenta HIVE; desde otra app entra directo
  if (!estado.abiertas.includes(svc) && desdeInicio) return <Continuar app={svc} />;
  if (APP_ROLES[svc] && !estado.roles[svc]) return <RolApp app={svc} />;
  const Pantalla = PANTALLAS[svc];
  return (
    <>
      <Pantalla key={svc} />
      <AnuncioFijo app={svc} />
    </>
  );
}

// Cada app tiene su propia puerta (si no, al pasar de una app a otra se reusaría el estado)
function PuertaPorApp() {
  const { svc } = useParams();
  return <Puerta key={svc} />;
}

// Enlace directo a una app (ubike.tu-dominio/ubike)
function Directa({ svc }) {
  return <Navigate to={`/app/${svc}`} replace />;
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
        <Route index element={<Hogar />} />
        <Route path="cuenta" element={<Navigate to="/app" replace />} />
        <Route path="elegir" element={<Navigate to="/app" replace />} />
        <Route path="inicio" element={<Protegida><Inicio /></Protegida>} />
        <Route path="colmena" element={<Protegida><Colmena /></Protegida>} />
        <Route path="gana" element={<Protegida><Gana /></Protegida>} />
        <Route path="beneficios" element={<Protegida><Beneficios /></Protegida>} />
        <Route path="perfil" element={<Protegida><Perfil /></Protegida>} />
        <Route path=":svc" element={<PuertaPorApp />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

