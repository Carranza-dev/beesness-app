import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { ORDEN } from '../data';
import HexCluster from '../components/HexCluster';
import { ChipRacha, SugerenciaApp } from '../components/Comunes';
import { sugerencias } from '../sugerencias';
import Icon from '../components/Icon';

// Panal de apps: salta entre las apps de Beesness que tienes y descubre las que te sirven
export default function Inicio() {
  const { estado } = useStore();
  const nav = useNavigate();
  const lista = ORDEN.filter((id) => estado.servicios.includes(id));
  const sugs = sugerencias(estado);
  const hora = new Date().getHours();
  const saludo = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches';

  return (
    <div className="pantalla" style={{ padding: 0, gap: 0 }}>
      <div className="barra">
        <div className="fila" style={{ gap: 10 }}>
          <button type="button" className="btn-icono" onClick={() => nav(-1)} aria-label="Volver"><Icon name="back" size={20} weight="bold" /></button>
        <div>
          <p className="muted" style={{ fontSize: 14 }}>{saludo}</p>
          <h1 style={{ fontSize: 26 }}>Hola, {estado.sesion.nombre}</h1>
        </div>
        </div>
        <div className="fila" style={{ gap: 8 }}>
          <ChipRacha />
          <Link to="/app/perfil" className="btn-icono" aria-label="Tu perfil"><Icon name="user" size={20} /></Link>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingBottom: 40 }}>
      <div style={{ padding: '0 0 8px', textAlign: 'center' }}>
        <h2 style={{ fontSize: 22 }}>Tus apps de Beesness</h2>
      </div>
      <div className="aparecer" style={{ display: 'flex', justifyContent: 'center' }}>
        <HexCluster servicios={lista} activo={null} onElegir={(id) => nav(`/app/${id}`, { state: { splash: true } })} ancho={360} alto={lista.length > 2 ? 290 : lista.length === 2 ? 180 : 160} r={62} gap={9} nombres tinte={0.22} />
      </div>
      </div>
      {sugs.length > 0 && (
        <div style={{ padding: '0 20px 26px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p className="etiqueta">Más apps de Beesness para ti</p>
          {sugs.map((sg) => <SugerenciaApp key={sg.app} sug={sg} compacta />)}
        </div>
      )}
    </div>
  );
}
