export default function Sh({ n, tag, t, id }: { n: string; tag: string; t: string; id: string }) {
  return (
    <header className="sh">
      <p className="sh-tag"><span>{n}</span>{tag}</p>
      <h2 id={id}>{t}</h2>
    </header>
  );
}
