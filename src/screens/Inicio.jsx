import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { ORDEN, SERVICIOS } from '../data';
import HexCluster from '../components/HexCluster';
import { Banner, ChipRacha, PanalSemana } from '../components/Comunes';
import Icon from '../components/Icon';

// Pantalla de hexágonos: lo primero que ve quien usa varios servicios
export default function Inicio() {
  const { estado } = useStore();
  const nav = useNavigate();
  const lista = ORDEN.filter((id) => estado.servicios.includes(id));
  if (lista.length === 1) return <Navigate to={`/app/${lista[0]}`} replace />;
  const hora = new Date().getHours();
  const saludo = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches';
  const envio = estado.envios.find((e) => e.estado !== 'Entregado');

  return (
    <div className="pantalla" style={{ padding: 0, gap: 0 }}>
      <div className="barra">
        <div>
          <p className="muted" style={{ fontSize: 14 }}>{saludo}</p>
          <h1 style={{ fontSize: 26 }}>Hola, {estado.sesion.nombre}</h1>
        </div>
        <div className="fila" style={{ gap: 8 }}>
          <ChipRacha />
          <Link to="/app/perfil" className="btn-icono" aria-label="Tu perfil"><Icon name="user" size={20} /></Link>
        </div>
      </div>

      <div style={{ padding: '18px 0 4px', textAlign: 'center' }}>
        <h2 style={{ fontSize: 22 }}>¿A dónde vamos hoy?</h2>
      </div>
      <div className="aparecer" style={{ display: 'flex', justifyContent: 'center' }}>
        <HexCluster servicios={lista} activo={null} onElegir={(id) => nav(`/app/${id}`)} ancho={360} alto={lista.length > 2 ? 290 : 180} r={62} gap={9} nombres tinte={0.22} />
      </div>

      <div style={{ padding: '6px 20px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Link to="/app/colmena" className="tarjeta" style={{ display: 'flex', alignItems: 'center', gap: 16, textDecoration: 'none', color: 'inherit' }}>
          <PanalSemana celdas={estado.celdas} tam={22} />
          <div style={{ flex: 1 }}>
            <b style={{ font: '700 17px var(--titulo)' }}>{estado.celdas.length} de 6 celdas</b>
            <p className="muted" style={{ fontSize: 14, marginTop: 4, lineHeight: 1.35 }}>
              {6 - estado.celdas.length === 1 ? 'Un uso más y completas tu panal' : `${6 - estado.celdas.length} usos más y completas tu panal`}
            </p>
          </div>
        </Link>

        {envio && estado.servicios.includes('mandategus') && (
          <Link to="/app/mandategus" className="item">
            <div className="hex" style={{ width: 38, height: 44, flex: 'none', background: SERVICIOS.mandategus.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="package" size={20} color="#121212" weight="bold" />
            </div>
            <div style={{ flex: 1 }}><b>Tu pedido va en camino</b><small>{envio.descripcion} · llega a las {envio.hora}</small></div>
          </Link>
        )}

        <Banner />

        <Link to="/app/gana" className="item">
          <div style={{ width: 40, height: 40, borderRadius: 12, background: '#0F5F45', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
            <Icon name="coins" size={22} color="#5FD3A6" weight="bold" />
          </div>
          <div style={{ flex: 1 }}><b>Gana con Beesness</b><small>Ganancias, rendimiento por llenado y aliados</small></div>
          <Icon name="arrow" size={18} color="#8F877A" />
        </Link>
      </div>
    </div>
  );
}
