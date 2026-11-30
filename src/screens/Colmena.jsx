import { useState } from 'react';
import { nivelDe, rachaHoy, useStore, esSocio, rolEn, nombreNivel, enFrase } from '../store';
import { COLMENAS_GRUPALES, NIVELES, PREMIOS, SERVICIOS } from '../data';
import { Barra, SemanaRacha } from '../components/Comunes';
import Bee from '../components/Bee';
import Icon from '../components/Icon';

// Tu racha: funciona como la de Duolingo, con la estética de Beesness
export default function Colmena() {
  const { estado, dispatch } = useStore();
  const [canjeado, setCanjeado] = useState(null);
  const n = nivelDe(estado.racha);
  const listo = rachaHoy(estado);
  const rol = esSocio(estado) ? 'socio' : 'usuario';
  const premios = PREMIOS.filter((p) => estado.servicios.includes(p.servicio) && (p.rol === 'todos' || p.rol === rolEn(estado, p.servicio)));

  const canjear = (p) => {
    dispatch({ type: 'canjear', premio: p });
    setCanjeado(p.id);
    setTimeout(() => setCanjeado(null), 2200);
  };

  return (
    <div className="pantalla" style={{ padding: 0, gap: 0 }}>
      <Barra atras titulo="Tu racha" derecha={<span />} />
      <div style={{ padding: '6px 20px 28px', display: 'flex', flexDirection: 'column', gap: 16 }}>

        <div className="aparecer racha-hero">
          <div>
            <p style={{ font: '800 72px/1 var(--titulo)', color: listo ? '#F2C060' : '#F5F1E8' }}>{estado.racha}</p>
            <p style={{ font: '700 19px var(--titulo)', marginTop: 4 }}>días de racha</p>
          </div>
          <div className={'hex' + (listo ? ' brilla' : '')} style={{ width: 96, height: 110, flex: 'none', background: listo ? '#F2C060' : '#2A2622', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Bee size={64} color={listo ? '#121212' : '#6B645A'} />
          </div>
        </div>

        <div className="tarjeta" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <p style={{ fontWeight: 700, lineHeight: 1.4, color: listo ? '#F2C060' : '#F5F1E8' }}>
            {listo ? '¡Ya extendiste tu racha hoy!' : 'Usa cualquier servicio hoy para extender tu racha.'}
          </p>
          <SemanaRacha dias={estado.dias} />
          <p className="muted" style={{ fontSize: 13, lineHeight: 1.4 }}>Un viaje, un recorrido en bici o un envío cuentan. El fin de semana no rompe tu racha.</p>
        </div>

        <div className="tarjeta fila" style={{ gap: 14 }}>
          <div className="hex" style={{ width: 46, height: 53, flex: 'none', background: '#2B2418', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="shield" size={24} color="#F2C060" weight="fill" />
          </div>
          <div style={{ flex: 1 }}>
            <b style={{ fontSize: 16 }}>{estado.protectores} {estado.protectores === 1 ? 'protector de racha' : 'protectores de racha'}</b>
            <p className="muted" style={{ fontSize: 13, marginTop: 3, lineHeight: 1.4 }}>Si un día de clase no usas Beesness, tu racha no se pierde. Ganas uno cuando llegas en MueveTegus y sigues en UBike.</p>
          </div>
        </div>

        {n.siguiente && (
          <div className="tarjeta" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="fila" style={{ justifyContent: 'space-between' }}>
              <div className="fila" style={{ gap: 8 }}><Icon name="target" size={20} color="#F2C060" weight="bold" /><b>Próxima meta, {n.siguiente.desde} días</b></div>
              <span className="muted" style={{ fontSize: 13, fontWeight: 700 }}>faltan {n.faltan}</span>
            </div>
            <div style={{ height: 10, borderRadius: 5, background: '#3A352F', overflow: 'hidden' }}><div style={{ width: `${Math.round(n.progreso * 100)}%`, height: '100%', borderRadius: 5, background: '#F2C060' }} /></div>
            <p className="muted" style={{ fontSize: 13 }}>Al subir de nivel {nombreNivel(n.actual.nombre)} a <b style={{ color: '#F5F1E8' }}>{nombreNivel(n.siguiente.nombre)}</b> tendrás {enFrase(n.siguiente[rol])}.</p>
          </div>
        )}

        <div className="fila" style={{ justifyContent: 'space-between', marginTop: 4 }}>
          <p className="etiqueta">Tus panales</p>
          <p style={{ font: '800 15px var(--titulo)', color: '#F2C060' }}>Tienes {estado.panales}</p>
        </div>
        <p className="muted" style={{ fontSize: 13, marginTop: -8 }}>Completa los 5 días de clase de una semana y ganas un panal. Cámbialos por premios.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {!premios.length && <p className="muted" style={{ fontSize: 14 }}>Activa más servicios en tu perfil para ver sus premios.</p>}
          {premios.map((p) => (
            <div key={p.id} className="item">
              <div className="hex" style={{ width: 32, height: 37, flex: 'none', background: SERVICIOS[p.servicio].color }} />
              <div style={{ flex: 1 }}><b>{p.titulo} {p.aliado && <span className="pill" style={{ marginLeft: 4 }}>ALIADO</span>}</b><small>{p.costo} {p.costo === 1 ? 'panal' : 'panales'}</small></div>
              <button type="button" className="btn btn-dorado" disabled={estado.panales < p.costo || canjeado === p.id} onClick={() => canjear(p)} style={{ padding: '8px 12px', fontSize: 14 }}>
                {canjeado === p.id ? '¡Listo!' : 'Canjear'}
              </button>
            </div>
          ))}
        </div>

        <p className="etiqueta" style={{ marginTop: 6 }}>Facultades con más panales este mes</p>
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
                <div style={{ flex: 1 }}><b>{nombreNivel(nv.nombre)}</b><small>Desde {nv.desde} días · {nv[rol]}</small></div>
              </div>
            );
          })}
        </div>
        <p style={{ fontSize: 11, color: '#8F877A' }}>Marcas aliadas con fines ilustrativos, sin acuerdos firmados.</p>
      </div>
    </div>
  );
}
