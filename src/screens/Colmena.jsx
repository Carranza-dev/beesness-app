import { useState } from 'react';
import { nivelDe, useStore } from '../store';
import { COLMENAS_GRUPALES, NIVELES, ORDEN, PREMIOS, SERVICIOS } from '../data';
import { Barra, PanalSemana } from '../components/Comunes';
import Bee from '../components/Bee';
import Icon from '../components/Icon';

const DIAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

export default function Colmena() {
  const { estado, dispatch } = useStore();
  const [canjeado, setCanjeado] = useState(null);
  const n = nivelDe(estado.racha);
  const hoyIdx = (new Date().getDay() + 6) % 7;
  const enjambre = ORDEN.filter((id) => estado.servicios.includes(id));

  const canjear = (p) => {
    dispatch({ type: 'canjear', premio: p });
    setCanjeado(p.id);
    setTimeout(() => setCanjeado(null), 2200);
  };

  return (
    <div className="pantalla" style={{ padding: 0, gap: 0 }}>
      <Barra atras titulo="Tu colmena" sub="HIVE" derecha={<span />} />
      <div style={{ padding: '10px 20px 28px', display: 'flex', flexDirection: 'column', gap: 16 }}>

        <div className="tarjeta aparecer" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Bee size={86} />
          <div style={{ flex: 1 }}>
            <p style={{ font: '800 42px/1 var(--titulo)', color: '#F2C060' }}>{estado.racha} <span style={{ fontSize: 17, color: '#F5F1E8' }}>días de racha</span></p>
            <p style={{ fontWeight: 700, fontSize: 14, marginTop: 6 }}>{n.actual.nombre}{n.siguiente ? ` · ${n.faltan} días para ${n.siguiente.nombre}` : ' · nivel máximo'}</p>
            <div style={{ marginTop: 10, height: 8, borderRadius: 4, background: '#3A352F', overflow: 'hidden' }}><div style={{ width: `${Math.round(n.progreso * 100)}%`, height: '100%', background: '#F2C060' }} /></div>
          </div>
        </div>

        <div className="fila" style={{ justifyContent: 'space-between' }} aria-label="Días de esta semana">
          {DIAS.map((d, i) => {
            const fin = i > 4;
            const hecho = !fin && i < hoyIdx;
            const hoy = i === hoyIdx;
            return (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 34, height: 34, borderRadius: '50%', background: hecho ? '#F2C060' : '#2A2622', border: hoy ? '2px dashed #F2C060' : 0, boxSizing: 'border-box' }} />
                <span style={{ fontSize: 12, fontWeight: 700, color: fin ? '#8F877A' : '#F5F1E8' }}>{d}</span>
              </div>
            );
          })}
        </div>
        <p className="muted" style={{ fontSize: 13, marginTop: -6 }}>Cuentan los días de clase. El fin de semana no rompe tu racha.</p>

        <div className="tarjeta" style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <PanalSemana celdas={estado.celdas} tam={38} />
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: 18 }}>Panal de la semana</h2>
            <p className="muted" style={{ fontSize: 13, marginTop: 6, lineHeight: 1.4 }}>{estado.celdas.length} de 6 celdas. {estado.celdas.some((c) => c.dorada) ? 'La dorada es un vuelo conectado.' : 'Cada uso llena una celda.'}</p>
            <div className="fila" style={{ gap: 2, marginTop: 10 }} aria-label={`Tu enjambre: ${enjambre.length} abejas`}>
              {enjambre.map((id, i) => <span key={id} className="vuela" style={{ animationDelay: `${i * 0.4}s` }}><Bee size={24} color={SERVICIOS[id].color} /></span>)}
              <span style={{ fontSize: 12, fontWeight: 700, color: '#B3AA9B', marginLeft: 4 }}>tu enjambre</span>
            </div>
          </div>
        </div>

        <div className="fila" style={{ justifyContent: 'space-between' }}>
          <p className="etiqueta">Canjea tus panales</p>
          <p style={{ font: '800 15px var(--titulo)', color: '#F2C060' }}>Tienes {estado.panales}</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {PREMIOS.map((p) => (
            <div key={p.id} className="item">
              <div className="hex" style={{ width: 32, height: 37, flex: 'none', background: SERVICIOS[p.servicio].color }} />
              <div style={{ flex: 1 }}><b>{p.titulo} {p.aliado && <span className="pill" style={{ marginLeft: 4 }}>ALIADO</span>}</b><small>{p.costo} {p.costo === 1 ? 'panal' : 'panales'}</small></div>
              <button type="button" className="btn btn-dorado" disabled={estado.panales < p.costo || canjeado === p.id} onClick={() => canjear(p)} style={{ padding: '8px 12px', fontSize: 14 }}>
                {canjeado === p.id ? '¡Listo!' : 'Canjear'}
              </button>
            </div>
          ))}
        </div>

        <p className="etiqueta" style={{ marginTop: 6 }}>Colmenas de la UNAH este mes</p>
        <div className="tarjeta" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {COLMENAS_GRUPALES.map((c, i) => {
            const max = COLMENAS_GRUPALES[0].panales;
            const tuya = c.nombre === 'Ingeniería';
            return (
              <div key={c.nombre}>
                <div className="fila" style={{ justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ fontWeight: tuya ? 800 : 600, color: tuya ? '#F2C060' : '#F5F1E8' }}>{i + 1}. {c.nombre}{tuya ? ' · tu facultad' : ''}</span>
                  <b>{c.panales}</b>
                </div>
                <div style={{ marginTop: 5, height: 6, borderRadius: 3, background: '#2A2622' }}><div style={{ width: `${(c.panales / max) * 100}%`, height: '100%', borderRadius: 3, background: tuya ? '#F2C060' : '#5A5348' }} /></div>
              </div>
            );
          })}
        </div>

        <p className="etiqueta" style={{ marginTop: 6 }}>Niveles</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {NIVELES.map((nv) => {
            const on = nv.nombre === n.actual.nombre;
            return (
              <div key={nv.nombre} className="item" style={{ border: on ? '1.5px solid #F2C060' : 0 }}>
                <Icon name={estado.racha >= nv.desde ? 'check' : 'lock'} size={20} color={estado.racha >= nv.desde ? '#F2C060' : '#5A5348'} weight="bold" />
                <div style={{ flex: 1 }}><b>{nv.nombre}</b><small>{nv.desde} días · {nv.beneficio}</small></div>
              </div>
            );
          })}
        </div>
        <p style={{ fontSize: 11, color: '#8F877A' }}>Marcas aliadas con fines ilustrativos, sin acuerdos firmados.</p>
      </div>
    </div>
  );
}
