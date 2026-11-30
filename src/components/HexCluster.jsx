import { SERVICIOS } from '../data';
import Icon from './Icon';

// Panal de servicios: dos arriba y uno abajo en medio, encajados entre celdas decorativas.
const pts = (cx, cy, r) => {
  const a = 0.8660254 * r;
  return [[cx, cy - r], [cx + a, cy - r / 2], [cx + a, cy + r / 2], [cx, cy + r], [cx - a, cy + r / 2], [cx - a, cy - r / 2]]
    .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
};

function disposicion(n, s, dy) {
  if (n <= 1) return { centros: [[0, 0]], y0: 0, medio: false };
  if (n === 2) return { centros: [[-s / 2, 0], [s / 2, 0]], y0: 0, medio: true };
  return { centros: [[-s / 2, -dy / 2], [s / 2, -dy / 2], [0, dy / 2]], y0: -dy / 2, medio: true };
}

export default function HexCluster({ servicios, activo, onElegir, ancho = 390, alto = 160, r = 36, gap = 7, nombres = false, tinte = 0.28 }) {
  const s = Math.sqrt(3) * r + gap;
  const dy = 1.5 * r + gap * 0.866;
  const cx0 = ancho / 2;
  const cy0 = alto / 2;
  const { centros, y0, medio } = disposicion(servicios.length, s, dy);
  const ocupado = centros.map(([x, y]) => `${Math.round(x)}|${Math.round(y)}`);

  const deco = [];
  for (let j = -4; j <= 4; j++) {
    const y = y0 + j * dy;
    const fila = Math.abs(j) % 2 === 0 ? medio : !medio;
    for (let k = -8; k <= 8; k++) {
      const x = (k + (fila ? 0.5 : 0)) * s;
      if (Math.abs(x) > ancho / 2 + r || Math.abs(y) > alto / 2 + r + 20) continue;
      if (ocupado.includes(`${Math.round(x)}|${Math.round(y)}`)) continue;
      deco.push({ x, y, t: (j * 7 + k * 3 + 20) % 4 === 0 });
    }
  }

  return (
    <div style={{ position: 'relative', width: ancho, height: alto, maxWidth: '100%' }}>
      <svg width={ancho} height={alto} viewBox={`0 0 ${ancho} ${alto}`} style={{ position: 'absolute', inset: 0, WebkitMaskImage: 'radial-gradient(ellipse 62% 64% at 50% 50%, #000 45%, transparent 100%)', maskImage: 'radial-gradient(ellipse 62% 64% at 50% 50%, #000 45%, transparent 100%)' }} aria-hidden="true">
        <g fill="none" stroke="#F2C060" strokeOpacity={tinte} strokeWidth="1.5">
          {deco.map((d, i) => <polygon key={i} points={pts(cx0 + d.x, cy0 + d.y, r)} fill={d.t ? '#2B2418' : 'transparent'} />)}
        </g>
        {servicios.map((id, i) => {
          const sv = SERVICIOS[id];
          const [x, y] = centros[i];
          const on = id === activo;
          const ix = r * 0.78;
          return (
            <g key={id}>
              <polygon points={pts(cx0 + x, cy0 + y, r)} fill={on ? sv.color : '#1E1C19'} stroke={on ? '#121212' : '#F2C060'} strokeOpacity={on ? 1 : 0.8} strokeWidth={on ? 4 : 1.5} />
              <Icon name={sv.icono} size={nombres ? ix * 0.8 : ix} color={on ? sv.tinta : (nombres ? '#F2C060' : '#B3AA9B')} weight={on ? 'bold' : 'regular'}
                x={cx0 + x - (nombres ? ix * 0.4 : ix / 2)} y={cy0 + y - (nombres ? ix * 0.75 : ix / 2)} />
              {nombres && (
                <text x={cx0 + x} y={cy0 + y + r * 0.42} textAnchor="middle" fill={on ? sv.tinta : '#F5F1E8'} style={{ font: `800 ${Math.round(r * 0.2)}px var(--texto)` }}>{sv.nombre}</text>
              )}
            </g>
          );
        })}
      </svg>
      {servicios.map((id, i) => {
        const [x, y] = centros[i];
        const sv = SERVICIOS[id];
        return (
          <button key={id} type="button" onClick={() => onElegir(id)} aria-label={sv.nombre + (id === activo ? ', servicio activo' : '')}
            style={{ position: 'absolute', left: cx0 + x - r * 0.87, top: cy0 + y - r, width: r * 1.74, height: r * 2, background: 'transparent', border: 0, padding: 0 }} />

        );
      })}
    </div>
  );
}
