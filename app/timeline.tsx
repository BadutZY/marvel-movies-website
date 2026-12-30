"use client";
import { memo, useEffect, useRef, useState } from "react";
import type { Detail } from "@/lib/titles";

// Kalimat pertama saja, dipotong per kata tanpa tanda titik tiga
const short = (i: Detail) => {
  const first = i.overview?.split(". ")[0];
  if (!first) return `${i.kind === "movie" ? "Film" : "Series"} ${i.phase ? `Fase ${i.phase}` : "X-Men"}, berlatar sekitar tahun ${i.story}.`;
  const words = first.replace(/\.+$/, "").split(" ");
  return words.slice(0, 22).join(" ") + (words.length > 22 ? "" : ".");
};

type Seg = { x0: number; y0: number; x1: number; y1: number; s: number };
const pathOf = ({ x0, y0, x1, y1, s }: Seg) => {
  const h = y1 - y0;
  return `M${x0} 0 C${x0 + s} ${h * 0.4} ${x1 - s} ${h * 0.6} ${x1} ${h}`;
};
// Cari x pada kurva untuk tinggi y tertentu, murni matematika tanpa membaca DOM
const xAt = ({ x0, y0, x1, y1, s }: Seg, y: number) => {
  const goal = (y - y0) / (y1 - y0);
  let lo = 0, hi = 1, t = 0.5, u = 0.5;
  for (let n = 0; n < 16; n++) {
    t = (lo + hi) / 2; u = 1 - t;
    if (1.2 * u * u * t + 1.8 * u * t * t + t * t * t < goal) lo = t; else hi = t;
  }
  return u * u * u * x0 + 3 * u * u * t * (x0 + s) + 3 * u * t * t * (x1 - s) + t * t * t * x1;
};

function Timeline({ items, by, seen, onOpen, onToggle }: {
  items: Detail[]; by: "year" | "story"; seen: string[];
  onOpen: (i: Detail) => void; onToggle: (id: string) => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLSpanElement>(null);
  const lines = useRef<(SVGSVGElement | null)[]>([]);
  const [segs, setSegs] = useState<Seg[]>([]);
  const data = useRef<Seg[]>([]);
  const redraw = useRef(() => {});
  const ids = items.map((i) => i.id).join();

  useEffect(() => {
    const el = wrap.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const blocks = [...el.querySelectorAll<HTMLElement>(".item")];
    let top = 0, view = innerHeight, cur = 0, target = 0, last = 0, raf = 0, count = 0, first = true, drawn: number[] = [];

    const paint = () => {
      const all = data.current;
      if (!all.length) return;
      const y = Math.min(cur, all[all.length - 1].y1);
      let active = all[0];
      all.forEach((g, n) => {
        const p = Math.round(Math.max(0, Math.min(1, (y - g.y0) / (g.y1 - g.y0))) * 1000) / 1000;
        if (y > g.y0) active = g;
        if (drawn[n] !== p && lines.current[n]) {
          drawn[n] = p;
          lines.current[n]!.style.clipPath = `inset(-10px -60px ${(1 - p) * 100}% -60px)`;
        }
      });
      hero.current!.style.transform = `translate3d(${xAt(active, Math.max(y, active.y0))}px, ${Math.max(y, 0)}px, 0)`;
      while (count < all.length && all[count].y1 <= y + 2) {
        blocks[count]?.querySelectorAll(".row, .year").forEach((n) => n.classList.add("on"));
        count++;
      }
    };
    const frame = (time: number) => {
      const dt = last ? Math.min(time - last, 50) : 16;
      last = time;
      cur += (target - cur) * (still ? 1 : 1 - Math.exp(-dt / 110));
      if (Math.abs(target - cur) < 0.4) cur = target;
      paint();
      raf = cur !== target ? requestAnimationFrame(frame) : 0;
      if (!raf) last = 0;
    };
    const scroll = () => {
      const end = scrollY + view >= document.documentElement.scrollHeight - 4;
      target = end ? (data.current.at(-1)?.y1 ?? 0) : Math.max(0, scrollY + view * 0.65 - top);
      if (first && data.current.length) { cur = target; first = false; }
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const measure = () => {
      view = innerHeight;
      const box = el.getBoundingClientRect();
      top = box.top + scrollY;
      let px = 0, py = 0;
      data.current = [...el.querySelectorAll<HTMLElement>(".dot")].map((n, i) => {
        // offsetTop tidak terpengaruh animasi transform
        const row = n.closest(".row") as HTMLElement;
        const x = n.offsetLeft + n.offsetWidth / 2, y = row.offsetTop + n.offsetTop + n.offsetHeight / 2;
        const g = { x0: i ? px : x, y0: py, x1: x, y1: y, s: box.width > 760 ? (i % 2 ? 90 : -90) : 10 };
        px = x; py = y;
        return g;
      });
      drawn = [];
      setSegs(data.current);
      scroll();
    };
    redraw.current = () => { drawn = []; paint(); };

    const ro = new ResizeObserver(measure);
    ro.observe(el);
    addEventListener("scroll", scroll, { passive: true });
    return () => { ro.disconnect(); removeEventListener("scroll", scroll); cancelAnimationFrame(raf); };
  }, [ids]);

  useEffect(() => redraw.current(), [segs]);

  return (
    <div className="tl" ref={wrap}>
      {segs.map((g, n) => (
        <div key={n} className="seg" style={{ top: g.y0, height: g.y1 - g.y0 }} aria-hidden>
          <svg><path d={pathOf(g)} className="route" /></svg>
          <svg ref={(node) => { lines.current[n] = node; }} style={{ clipPath: "inset(0 0 100% 0)" }}><path d={pathOf(g)} className="drawn" /></svg>
        </div>
      ))}
      <span ref={hero} className="hero" aria-hidden />
      {items.map((i, n) => {
        const watched = seen.includes(i.id);
        return (
          <div key={i.id} className="item">
            {(n === 0 || items[n - 1][by] !== i[by]) && (
              <h3 className="year"><small>{by === "year" ? "Tahun rilis" : "Tahun cerita"}</small>{i[by]}</h3>
            )}
            <div className={`row ${n % 2 ? "r" : "l"}`}>
              <span className="dot" />
              <article>
                <button className="cover" onClick={() => onOpen(i)}>
                  {i.poster ? <img src={i.poster} alt={`Poster ${i.name}`} loading="lazy" decoding="async" width={342} height={513} /> : <span className="blank">{i.name}</span>}
                  <strong>{i.name}</strong>
                  <span>{short(i)}</span>
                </button>
                <button className={`btn ${watched ? "seen" : ""}`} aria-pressed={watched} onClick={() => onToggle(i.id)}>{watched ? "Sudah ditonton" : "Belum ditonton"}</button>
              </article>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default memo(Timeline);
