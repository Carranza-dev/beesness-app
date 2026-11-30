import { useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { nivelDe, useStore } from '../store';
import { ALIADOS, CENTRO_CU, LLENADOS } from '../data';
import Mapa from '../components/Mapa';
import { Banner, Barra, PinAliado } from '../components/Comunes';
import Bee from '../components/Bee';
import Icon from '../components/Icon';

const lps = (n) => 'L ' + Math.round(n).toLocaleString('es-HN');

export default function Gana() {
  const { estado } = useStore();
  const [llenados, setLlenados] = useState(LLENADOS);
  const [form, setForm] = useState({ galones: '', km: '' });
  const n = nivelDe(estado.racha);

  const kmpg = llenados.reduce((s, l) => s + l.km, 0) / llenados.reduce((s, l) => s + l.galones, 0);
  const ultimo = llenados[llenados.length - 1];
  const precio = ultimo.precio;
  const costoKm = precio / kmpg;
  const viajeKm = 9.4;
  const gastoMes = llenados.reduce((s, l) => s + l.galones * l.precio, 0);
  const recuperado = 1290;
  const caida = llenados.length > 1 && ultimo.km / ultimo.galones < kmpg * 0.9;

  const registrar = (e) => {
    e.preventDefault();
    const g = parseFloat(form.galones), k = parseFloat(form.km);
    if (!(g > 0 && k > 0)) return;
    setLlenados((l) => [...l, { fecha: 'hoy', galones: g, km: k, precio }]);
    setForm({ galones: '', km: '' });
  };

  const marcadores = useMemo(() => ALIADOS.map((a) => ({ id: a.id, lngLat: a.lngLat, nodo: <PinAliado icono={a.icono} />, etiqueta: `${a.marca}: ${a.beneficio}` })), []);

  if (estado.rol !== 'socio') return <Navigate to="/app/perfil" replace />;

  return (
    <div className="pantalla" style={{ padding: 0, gap: 0 }}>
      <Barra atras titulo="Gana con Beesness" sub="Para quienes manejan y entregan" />
      <div style={{ padding: '10px 20px 28px', display: 'flex', flexDirection: 'column', gap: 14 }}>

        <div className="aparecer" style={{ padding: 20, borderRadius: 22, background: '#159A6C', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <p style={{ font: '800 13px var(--texto)', letterSpacing: '.1em', textTransform: 'uppercase' }}>Tus ganancias de noviembre</p>
          <p style={{ font: '800 46px/1 var(--titulo)' }}>L 1,840</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 10 }}>
            <div style={{ padding: 12, borderRadius: 14, background: 'rgba(18,18,18,.25)' }}><b style={{ font: '700 18px var(--titulo)' }}>L 1,290</b><p style={{ fontSize: 12, fontWeight: 700 }}>Viajes compartidos</p></div>
            <div style={{ padding: 12, borderRadius: 14, background: 'rgba(18,18,18,.25)' }}><b style={{ font: '700 18px var(--titulo)' }}>L 550</b><p style={{ fontSize: 12, fontWeight: 700 }}>Envíos en tu ruta</p></div>
          </div>
        </div>

        <div className="tarjeta" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="fila" style={{ justifyContent: 'space-between' }}>
            <div className="fila"><Icon name="gauge" size={24} color="#F2C060" /><b style={{ fontSize: 16 }}>Rendimiento por llenado</b></div>
            <p style={{ font: '800 26px var(--titulo)', color: '#F2C060' }}>{kmpg.toFixed(1)} <span style={{ fontSize: 12, color: '#B3AA9B' }}>km/gal</span></p>
          </div>
          {caida && <div className="fila" style={{ padding: 10, borderRadius: 12, background: '#3A2620' }}><Icon name="warn" size={20} color="#E2725B" /><p style={{ fontSize: 13 }}>Tu último llenado rindió menos de lo normal. Revisa llantas o lleva el carro al taller.</p></div>}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 8, textAlign: 'center' }}>
            <div><b style={{ font: '800 18px var(--titulo)' }}>{lps(costoKm * viajeKm)}</b><p className="muted" style={{ fontSize: 11 }}>costo real de tu viaje</p></div>
            <div><b style={{ font: '800 18px var(--titulo)' }}>{lps(gastoMes)}</b><p className="muted" style={{ fontSize: 11 }}>gasolina del mes</p></div>
            <div><b style={{ font: '800 18px var(--titulo)', color: '#5FD3A6' }}>{lps(recuperado)}</b><p className="muted" style={{ fontSize: 11 }}>recuperado compartiendo</p></div>
          </div>
          <form onSubmit={registrar} className="fila" style={{ gap: 8, alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div className="campo" style={{ flex: '1 1 90px', minWidth: 0 }}><label htmlFor="gal" style={{ fontSize: 12 }}>Galones</label><input id="gal" inputMode="decimal" value={form.galones} onChange={(e) => setForm({ ...form, galones: e.target.value })} placeholder="8.2" style={{ padding: 10, width: '100%' }} /></div>
            <div className="campo" style={{ flex: '1 1 90px', minWidth: 0 }}><label htmlFor="km" style={{ fontSize: 12 }}>Km recorridos</label><input id="km" inputMode="decimal" value={form.km} onChange={(e) => setForm({ ...form, km: e.target.value })} placeholder="280" style={{ padding: 10, width: '100%' }} /></div>
            <button type="submit" className="btn btn-dorado" style={{ padding: '11px 14px', fontSize: 14 }}>Registrar</button>
          </form>
          <p className="muted" style={{ fontSize: 12 }}>Precio del galón de referencia: L {precio}. En Honduras el precio máximo lo fija el gobierno cada semana.</p>
        </div>

        <Banner marca="Puma" texto="10% en tu próximo llenado si compartes 3 viajes esta semana" />

        <div className="fila" style={{ justifyContent: 'space-between' }}>
          <p className="etiqueta">Aliados cerca de ti</p>
        </div>
        <div style={{ borderRadius: 18, overflow: 'hidden' }}>
          <Mapa centro={CENTRO_CU} zoom={13.6} encuadre={ALIADOS.map((a) => a.lngLat)} marcadores={marcadores} altura={190} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {ALIADOS.map((a) => (
            <div key={a.id} className="item">
              <div style={{ width: 44, height: 44, borderRadius: 12, background: '#2A2622', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', font: '800 12px var(--titulo)', color: '#F2C060' }}>
                {a.tipo === 'Taller' ? <Icon name="wrench" size={22} color="#F2C060" /> : a.marca}
              </div>
              <div style={{ flex: 1 }}><b>{a.beneficio}</b><small>{a.tipo} · {a.zona} · {a.km} km</small></div>
            </div>
          ))}
          <div className="item" style={{ background: '#2A2622' }}>
            <Icon name="wrench" size={22} color="#F2C060" />
            <div style={{ flex: 1 }}><b>Cambio de aceite en 420 km</b><small>Recordatorio según tu kilometraje</small></div>
          </div>
        </div>

        <div className="fila" style={{ padding: '14px 16px', borderRadius: 16, background: '#2A2622' }}>
          <Bee size={34} />
          <p style={{ fontSize: 13, lineHeight: 1.4 }}>Como <b>{n.actual.nombre}</b> tienes {n.actual.socio.toLowerCase()}. {n.siguiente ? <>Al llegar a <b style={{ color: '#F2C060' }}>{n.siguiente.nombre}</b>: {n.siguiente.socio.toLowerCase()}.</> : null}</p>
        </div>
        <p style={{ fontSize: 11, color: '#8F877A' }}>Datos de ejemplo. Marcas aliadas con fines ilustrativos, sin acuerdos firmados.</p>
      </div>
    </div>
  );
}
