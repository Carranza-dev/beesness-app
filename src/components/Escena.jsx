// Ambiente de fondo para el modo Presentar: un espacio de estudio universitario al atardecer,
// desenfocado como en una foto con poca profundidad de campo para que el teléfono resalte.
const W = 1920, H = 1080;

// Pseudoaleatorio fijo para que la escena siempre se vea igual
function rng(semilla) {
  let s = semilla;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

const LOMOS = ['#7A2E2A', '#2F4A6B', '#C9A14A', '#3E5E45', '#8C6A4A', '#5B3B5E', '#B4552F', '#D8CBB0', '#24343F', '#6E7F3A'];

function Libros() {
  const r = rng(7);
  const filas = [];
  for (let f = 0; f < 5; f++) {
    const y = 120 + f * 150;
    let x = 640;
    const libros = [];
    while (x < 1280) {
      const w = 14 + Math.floor(r() * 22);
      const h = 90 + Math.floor(r() * 40);
      if (r() < 0.07) { x += 40; continue; }
      libros.push(<rect key={x} x={x} y={y + 130 - h} width={w - 2} height={h} rx="2" fill={LOMOS[Math.floor(r() * LOMOS.length)]} opacity={0.75 + r() * 0.25} />);
      x += w;
    }
    filas.push(
      <g key={f}>
        {libros}
        <rect x="620" y={y + 130} width="680" height="14" fill="#3A2A1C" />
      </g>
    );
  }
  return <g>{filas}</g>;
}

function LucesCiudad({ x0, x1, y0, y1, n, semilla }) {
  const r = rng(semilla);
  return Array.from({ length: n }, (_, i) => (
    <circle key={i} cx={x0 + r() * (x1 - x0)} cy={y0 + r() * (y1 - y0)} r={1.5 + r() * 2.5} fill={r() < 0.7 ? '#FFD98A' : '#FFF4DA'} opacity={0.5 + r() * 0.5} />
  ));
}

function Ventana({ x }) {
  return (
    <g>
      <rect x={x} y="90" width="440" height="640" fill="url(#cielo)" />
      {/* Cerros de Tegucigalpa con luces encendiéndose */}
      <path d={`M${x} 560 C ${x + 80} 500, ${x + 150} 520, ${x + 220} 490 S ${x + 360} 470, ${x + 440} 520 L ${x + 440} 730 L ${x} 730 Z`} fill="#2B2236" />
      <path d={`M${x} 620 C ${x + 100} 590, ${x + 200} 610, ${x + 300} 580 S ${x + 400} 600, ${x + 440} 590 L ${x + 440} 730 L ${x} 730 Z`} fill="#1B1622" />
      <LucesCiudad x0={x + 10} x1={x + 430} y0={540} y1={720} n={70} semilla={x + 3} />
      {/* Marco y parteluces */}
      <rect x={x} y="90" width="440" height="640" fill="none" stroke="#1A1410" strokeWidth="22" />
      <rect x={x + 214} y="90" width="12" height="640" fill="#1A1410" />
      <rect x={x} y="380" width="440" height="12" fill="#1A1410" />
    </g>
  );
}

export default function Escena() {
  const r = rng(42);
  const bokeh = Array.from({ length: 26 }, (_, i) => ({ i, x: r() * W, y: r() * 700, rad: 20 + r() * 60, o: 0.08 + r() * 0.18, c: r() < 0.75 ? '#FFC870' : '#FFE9C2' }));
  return (
    <div className="escena" aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="pared" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2A1F17" />
            <stop offset="1" stopColor="#3B2B1E" />
          </linearGradient>
          <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2C3E6B" />
            <stop offset=".45" stopColor="#9A5A6E" />
            <stop offset=".75" stopColor="#F09A5A" />
            <stop offset="1" stopColor="#FFC97A" />
          </linearGradient>
          <linearGradient id="madera" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8A5A34" />
            <stop offset=".15" stopColor="#6E4426" />
            <stop offset="1" stopColor="#3A2314" />
          </linearGradient>
          <radialGradient id="lampara" cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#FFE2A8" stopOpacity=".9" />
            <stop offset="1" stopColor="#FFB85C" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="vineta" cx=".5" cy=".5" r=".75">
            <stop offset=".55" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity=".7" />
          </radialGradient>
          <filter id="desenfoque" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="9" /></filter>
          <filter id="suave"><feGaussianBlur stdDeviation="3" /></filter>
        </defs>

        <g filter="url(#desenfoque)">
          <rect width={W} height={H} fill="url(#pared)" />
          <Ventana x={110} />
          <Ventana x={1370} />
          {/* Luz del atardecer entrando por las ventanas */}
          <path d="M110 730 L550 730 L760 1080 L-60 1080 Z" fill="#FFB76B" opacity=".10" />
          <path d="M1370 730 L1810 730 L1980 1080 L1160 1080 Z" fill="#FFB76B" opacity=".10" />
          {/* Librero del fondo */}
          <rect x="610" y="100" width="700" height="760" fill="#24190F" />
          <Libros />
          {/* Lámparas colgantes */}
          {[420, 960, 1500].map((x) => (
            <g key={x}>
              <rect x={x - 2} y="0" width="4" height="70" fill="#141010" />
              <path d={`M${x - 46} 110 Q ${x} 50 ${x + 46} 110 Z`} fill="#1E1A16" />
              <ellipse cx={x} cy="118" rx="150" ry="110" fill="url(#lampara)" />
            </g>
          ))}
          {/* Escritorio */}
          <rect x="0" y="830" width={W} height="250" fill="url(#madera)" />
          <rect x="0" y="826" width={W} height="8" fill="#B07A4A" opacity=".7" />
          {/* Laptop, cuaderno y café sobre el escritorio */}
          <g opacity=".95">
            <path d="M180 880 L560 880 L600 940 L140 940 Z" fill="#B8B4AE" />
            <rect x="200" y="700" width="340" height="182" rx="10" fill="#2A2C31" />
            <rect x="214" y="714" width="312" height="156" rx="4" fill="#3B6EA8" opacity=".55" />
            <rect x="1380" y="880" width="280" height="60" rx="6" fill="#E8DFCC" transform="rotate(-6 1520 910)" />
            <rect x="1395" y="878" width="250" height="4" fill="#C9A14A" transform="rotate(-6 1520 910)" />
            <rect x="1720" y="800" width="80" height="100" rx="12" fill="#F2EDE4" />
            <path d="M1800 820 q 34 0 34 30 q 0 30 -34 30" fill="none" stroke="#F2EDE4" strokeWidth="10" />
            <ellipse cx="1760" cy="802" rx="40" ry="8" fill="#5A3A22" />
          </g>
          {/* Destellos de luz (bokeh) */}
          {bokeh.map((b) => <circle key={b.i} cx={b.x} cy={b.y} r={b.rad} fill={b.c} opacity={b.o} />)}
        </g>

        {/* Sombra del teléfono sobre el escritorio */}
        <ellipse cx={W / 2} cy="1000" rx="300" ry="34" fill="#000" opacity=".45" filter="url(#suave)" />
        <rect width={W} height={H} fill="url(#vineta)" />
      </svg>
    </div>
  );
}
