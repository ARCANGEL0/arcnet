import Px from "./Px";

const LN: Record<string, string> = {
  term: "M3 5h18v14H3z M7 10l3 2-3 2 M12 15h5",
  sun: "M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M4.9 19.1l1.4-1.4 M17.7 6.3l1.4-1.4",
  moon: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z",
  copy: "M8 8h12v12H8z M16 8V4H4v12h4",
  check: "M4 12.5l5 5L20 6.5",
  arrow: "M7 17L17 7 M9 7h8v8",
  send: "M21 4L3 11l6 2.5L19 6l-8 9v5l3.5-4 4 3z",
  call: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z",
  code: "M8 7l-5 5 5 5 M16 7l5 5-5 5 M14 4l-4 16",
  play: "M8 5l11 7-11 7z",
  ring: "M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16",
  lock: "M6 11h12v9H6z M8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  dup: "M9 9h11v11H9z M15 9V4H4v11h5",
  trash: "M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13",
  web: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18 M3 12h18 M12 3c3 3.2 3 14.8 0 18 M12 3c-3 3.2-3 14.8 0 18",
  gate: "M4 20V8l8-4 8 4v12 M9 20v-7h6v7 M4 12h16",
  bot: "M5 9h14v10H5z M12 5v4 M9 13.5h.01 M15 13.5h.01 M9 16.5h6 M2 13v3 M22 13v3",
  shield: "M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z M9 12l2 2 4-4",
  mail: "M3 5h18v14H3z M3 6l9 7 9-7",
};

const PXN: Record<string, string> = { ring: "target", dup: "copy", trash: "box", play: "arrow", lock: "shield" };

export default function Ic({ n }: { n: string }) {
  return (
    <span className="ic" aria-hidden="true">
      <svg className="ic-l" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={LN[n]} /></svg>
      <Px className="ic-p" n={PXN[n] ?? n} />
    </span>
  );
}
