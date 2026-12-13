export default function Head({ n, t, s, id }: { n: string; t: string; s: string; id?: string }) {
  return (
    <header className="sh">
      <span className="sh-n" aria-hidden="true">{n}</span>
      <div className="sh-t">
        <h2 id={id}>{t}</h2>
        <span className="sh-s">{s}</span>
      </div>
    </header>
  );
}
