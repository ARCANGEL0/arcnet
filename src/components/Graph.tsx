import Ic from "./Ic";
import { SERVICES } from "@/lib/data";

const W = 300, H = 156, BW = 1560, BH = 1000;

const elbow = (ax: number, ay: number, bx: number, by: number) => {
  const mx = Math.round((ax + bx) / 2), r = 18, dn = by > ay ? 1 : -1;
  if (Math.abs(by - ay) < r * 2) return `M${ax} ${ay} H${bx}`;
  return `M${ax} ${ay} H${mx - r} Q${mx} ${ay} ${mx} ${ay + r * dn} V${by - r * dn} Q${mx} ${by} ${mx + r} ${by} H${bx}`;
};

const edges = () => {
  const s = SERVICES;
  const out = [elbow(-40, s[0].y + H / 2 + 120, s[0].x - 8, s[0].y + H / 2)];
  for (let i = 0; i < s.length - 1; i++) out.push(elbow(s[i].x + W + 8, s[i].y + H / 2, s[i + 1].x - 8, s[i + 1].y + H / 2));
  const l = s[s.length - 1];
  out.push(elbow(l.x + W + 8, l.y + H / 2, BW + 40, l.y + H / 2 - 160));
  return out;
};

export const GRAPH = { W, H, BW, BH };

export default function Graph() {
  return (
    <div className="gv" role="img" aria-label="Diagram of a project: client app, gateway, agent and security audit, connected in sequence">
      <div className="gb" style={{ width: BW, height: BH }}>
        <svg className="ge" viewBox={`0 0 ${BW} ${BH}`} width={BW} height={BH} aria-hidden="true">
          {edges().map((d, i) => (
            <g key={i}>
              <path className="ge-g" d={d} />
              <path className="ge-l" data-e={i} d={d} pathLength={1} />
            </g>
          ))}
        </svg>
        <span className="gx" style={{ left: 40, top: 60 }}>fig. 01</span>
        <span className="gx" style={{ left: BW - 240, top: BH - 70 }}>release</span>
        {SERVICES.map((s, i) => (
          <div key={s.id} className="nd" data-n={i} style={{ left: s.x, top: s.y, width: W, height: H }} aria-hidden="true">
            <div className="nd-bar"><Ic n="play" /><Ic n="ring" /><Ic n="lock" /><Ic n="dup" /><Ic n="trash" /></div>
            <i className="hd hl" /><i className="hd hr" />
            <div className="nd-h"><b>{s.node}</b><span className="nd-c"><Ic n={s.ic} />{s.chip}</span></div>
            <div className="nd-f"><span>{s.field}</span><code>{s.val}</code></div>
            <div className="nd-t"><span>{s.flag}</span><i className="sw" /></div>
          </div>
        ))}
      </div>
    </div>
  );
}
