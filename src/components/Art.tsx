const VW = 900, VH = 280;

type P = [number, number];
const iso = (x: number, y: number, z: number): P => [430 + (x - y) * 17.3, 58 + (x + y) * 10 - z * 20];
const poly = (pts: P[]) => pts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ");

function box(x: number, y: number, z: number, w: number, d: number, h: number) {
  const t = [iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)];
  const fl = [iso(x, y + d, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x, y + d, z + h)];
  const fr = [iso(x + w, y, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x + w, y, z + h)];
  return [t, fl, fr];
}

function Room() {
  const floor = [iso(0, 0, 0), iso(11, 0, 0), iso(11, 11, 0), iso(0, 11, 0)];
  const wl = [iso(0, 0, 0), iso(0, 11, 0), iso(0, 11, 6), iso(0, 0, 6)];
  const wr = [iso(0, 0, 0), iso(11, 0, 0), iso(11, 0, 6), iso(0, 0, 6)];
  const grid: string[] = [];
  for (let i = 1; i < 11; i++) {
    const a = iso(i, 0, 0), b = iso(i, 11, 0), c = iso(0, i, 0), d = iso(11, i, 0);
    grid.push(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}M${c[0]} ${c[1]}L${d[0]} ${d[1]}`);
  }
  const win = [iso(4, 0, 2.4), iso(8, 0, 2.4), iso(8, 0, 4.8), iso(4, 0, 4.8)];
  const winm = [iso(6, 0, 2.4), iso(6, 0, 4.8)];
  const parts = [
    ...box(6.4, 5.6, 0, 4, 5, 1.2),
    ...box(6.4, 5.6, 1.2, 1, 5, 1.4),
    ...box(0.4, 1, 0, 2.2, 5, 2.2),
    ...box(0.8, 2, 2.2, 1.4, 1.6, 1.3),
    ...box(1.2, 7.6, 0, 2, 2, 0.9),
    ...box(1.4, 7.8, 0.9, 1.6, 1.6, 1.5),
  ];
  const scr = [iso(3, 8.2, 1.15), iso(3, 9.2, 1.15), iso(3, 9.2, 2.1), iso(3, 8.2, 2.1)];
  return (
    <g>
      <polygon className="a-f" points={poly(floor)} />
      <path className="a-h" d={grid.join("")} />
      <polygon className="a-f" points={poly(wl)} />
      <polygon className="a-f" points={poly(wr)} />
      <polygon className="a-k" points={poly(win)} />
      <path className="a-h" d={`M${winm[0][0]} ${winm[0][1]}L${winm[1][0]} ${winm[1][1]}`} />
      {parts.map((p, i) => <polygon key={i} className="a-f" points={poly(p)} />)}
      <polygon className="a-k" points={poly(scr)} />
      <path className="a-d" d="M120 230 H300 M120 224 v12 M300 224 v12" />
      <text className="a-t" x="120" y="256">apt. 2005, room 01</text>
      <text className="a-t" x="700" y="40">fig. 02</text>
    </g>
  );
}

function Recon() {
  const cx = 450, cy = 140, n = 9;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? 108 : 124;
    return [cx + Math.cos(a) * r * 2.1, cy + Math.sin(a) * r * 0.95] as P;
  });
  const lab = ["recon", "ports", "web", "creds", "exploit", "pivot", "loot", "notes", "report"];
  return (
    <g>
      <ellipse className="a-d" cx={cx} cy={cy} rx={262} ry={118} />
      <ellipse className="a-h" cx={cx} cy={cy} rx={150} ry={68} />
      {pts.map((p, i) => <path key={i} className="a-h" d={`M${cx} ${cy}L${p[0]} ${p[1]}`} />)}
      {pts.map((p, i) => <path key={`b${i}`} className="a-h" d={`M${p[0]} ${p[1]}L${pts[(i + 1) % n][0]} ${pts[(i + 1) % n][1]}`} />)}
      {pts.map((p, i) => (
        <g key={`n${i}`}>
          <rect className={i === 0 || i === 8 ? "a-k" : "a-f"} x={p[0] - 7} y={p[1] - 7} width={14} height={14} />
          <text className="a-t" x={p[0] + 14} y={p[1] + 4}>{lab[i]}</text>
        </g>
      ))}
      <circle className="a-f" cx={cx} cy={cy} r={30} />
      <circle className="a-h" cx={cx} cy={cy} r={14} />
      <path className="a-l" d={`M${cx - 48} ${cy}H${cx + 48}M${cx} ${cy - 48}V${cy + 48}`} />
      <text className="a-t" x="40" y="40">fig. 03</text>
    </g>
  );
}

function Gate() {
  const ins = [40, 80, 120, 160, 200, 240];
  const outs = [60, 120, 180, 240];
  return (
    <g>
      {ins.map((y, i) => (
        <g key={i}>
          <rect className="a-f" x={60} y={y - 10} width={64} height={20} rx={4} />
          <text className="a-t" x={70} y={y + 4}>req</text>
          <path className="a-h" d={`M124 ${y} C 260 ${y}, 260 140, 370 140`} />
        </g>
      ))}
      <rect className="a-k" x={370} y={92} width={150} height={96} rx={10} />
      <text className="a-w" x={392} y={146}>ArcX</text>
      {outs.map((y, i) => (
        <g key={`o${i}`}>
          <path className="a-h" d={`M520 140 C 620 140, 620 ${y}, 720 ${y}`} />
          <rect className="a-f" x={720} y={y - 14} width={120} height={28} rx={6} />
          <text className="a-t" x={734} y={y + 4}>{["auth", "data", "agents", "files"][i]}</text>
        </g>
      ))}
      <path className="a-d" d="M370 220 H520 M370 214 v12 M520 214 v12" />
      <text className="a-t" x="378" y="248">api.arcangelo.net</text>
      <text className="a-t" x="60" y="22">fig. 04</text>
    </g>
  );
}

function Deck() {
  const bars = [["cpu", 0.62], ["mem", 0.44], ["bat", 0.81]] as const;
  return (
    <g>
      <rect className="a-f" x={150} y={30} width={600} height={220} rx={8} />
      <path className="a-l" d="M150 56 H750" />
      <circle className="a-k" cx={170} cy={43} r={4} />
      <circle className="a-f" cx={186} cy={43} r={4} />
      <circle className="a-f" cx={202} cy={43} r={4} />
      <text className="a-t" x={176} y={92}>~ $ hyprctl reload</text>
      <text className="a-t" x={176} y={116}>~ $ ags run</text>
      <rect className="a-k" x={176} y={128} width={9} height={14} />
      {bars.map(([n, v], i) => (
        <g key={n}>
          <text className="a-t" x={176} y={178 + i * 24}>{n}</text>
          <rect className="a-f" x={214} y={168 + i * 24} width={220} height={12} />
          <rect className="a-k" x={214} y={168 + i * 24} width={220 * v} height={12} />
        </g>
      ))}
      <circle className="a-f" cx={640} cy={150} r={64} />
      <circle className="a-h" cx={640} cy={150} r={40} />
      <path className="a-h" d="M576 150 H704 M640 86 V214" />
      <path className="a-k" d="M640 150 L668 120 L652 156 Z" />
      <text className="a-t" x="770" y="40">fig. 05</text>
    </g>
  );
}

const MAP: Record<string, () => React.ReactElement> = { psx: Room, mitsu: Recon, arcx: Gate, deck: Deck };

export default function Art({ id }: { id: string }) {
  const C = MAP[id];
  return (
    <svg className="art" viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <C />
    </svg>
  );
}
