import { useMemo } from 'react';
import { enFrase, esSocio, nivelDe, nombreNivel, useStore } from '../store';
import { ALIADOS, CENTRO_CU, NIVELES, PATROCINADORES, SERVICIOS } from '../data';
import Mapa from '../components/Mapa';
import { Barra, PinAliado } from '../components/Comunes';
import Bee from '../components/Bee';
import Icon from '../components/Icon';

// Promociones y beneficios ganados, aparte de las ganancias
export default function Beneficios() {
  const { estado } = useStore();
  const socio = esSocio(estado);
  const rol = socio ? 'socio' : 'usuario';
  const n = nivelDe(estado.racha);
  const desbloqueados = NIVELES.filter((nv) => estado.racha >= nv.desde);
  const promos = PATROCINADORES.filter((p) => p.apps.some((a) => estado.servicios.includes(a)));
  const marcadores = useMemo(() => ALIADOS.map((a) => ({ id: a.id, lngLat: a.lngLat, nodo: <PinAliado icono={a.icono} />, etiqueta: `${a.marca}: ${a.beneficio}` })), []);

  return (
    <div className="pantalla" style={{ padding: 0, gap: 0 }}>
      <Barra atras titulo="Beneficios y promociones" />
      <div style={{ padding: '10px 20px 28px', display: 'flex', flexDirection: 'column', gap: 14 }}>

        <div className="tarjeta aparecer fila" style={{ gap: 14 }}>
          <span style={{ flex: "none" }}><Bee size={44} /></span>
          <p style={{ fontSize: 14, lineHeight: 1.45 }}>
            Como {socio ? 'socio' : 'usuario'} en nivel <b style={{ color: '#F2C060' }}>{nombreNivel(n.actual.nombre)}</b> tienes este beneficio: {enFrase(n.actual[rol])}.
            {n.siguiente && <> Al subir a nivel <b>{nombreNivel(n.siguiente.nombre)}</b>, en {n.faltan} días de racha, obtienes: {enFrase(n.siguiente[rol])}.</>}
          </p>
        </div>

        <p className="etiqueta">Beneficios ganados</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: -6 }}>
          {estado.canjes.map((c) => (
            <div key={c.t} className="item" style={{ border: '1.5px solid #F2C060' }}>
              <Icon name="gift" size={22} color="#F2C060" weight="fill" />
              <div style={{ flex: 1 }}><b>{c.titulo}</b><small>Canjeado con tus panales · listo para usar</small></div>
            </div>
          ))}
          {desbloqueados.map((nv) => (
            <div key={nv.nombre} className="item">
              <Icon name="check" size={22} color="#5FD3A6" weight="fill" />
              <div style={{ flex: 1 }}><b>{nv[rol]}</b><small>Por llegar a nivel {nombreNivel(nv.nombre)}</small></div>
            </div>
          ))}
        </div>

        {socio && (
          <>
            <p className="etiqueta" style={{ marginTop: 4 }}>Aliados para socios</p>
            <div style={{ borderRadius: 18, overflow: 'hidden', marginTop: -6 }}>
              <Mapa centro={CENTRO_CU} zoom={13.6} encuadre={ALIADOS.map((a) => a.lngLat)} marcadores={marcadores} altura={180} />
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
            </div>
          </>
        )}

        <p className="etiqueta" style={{ marginTop: 4 }}>Promociones de aliados</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: -6 }}>
          {promos.map((p) => (
            <div key={p.id} className="item">
              <div style={{ width: 44, height: 44, borderRadius: 12, flex: 'none', background: `linear-gradient(150deg, ${p.fondo[0]}, ${p.fondo[1]})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="store" size={22} color="#F5F1E8" />
              </div>
              <div style={{ flex: 1 }}><b>{p.oferta}</b><small>{p.marca} · en {p.apps.map((a) => SERVICIOS[a].nombre).join(' y ')}</small></div>
            </div>
          ))}
        </div>
        <p style={{ fontSize: 11, color: '#8F877A' }}>Marcas y negocios aliados con fines ilustrativos, sin acuerdos firmados.</p>
      </div>
    </div>
  );
}
