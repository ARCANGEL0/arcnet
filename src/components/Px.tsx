import { rects } from "@/lib/px";

export default function Px({ n, className }: { n: string; className?: string }) {
  return <svg className={className} viewBox="0 0 12 12" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true" dangerouslySetInnerHTML={{ __html: rects(n) }} />;
}
