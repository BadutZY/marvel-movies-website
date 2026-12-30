"use client";
import { useEffect, useRef, useState } from "react";
import { backdrop } from "./backdrop";
import type { Detail } from "@/lib/titles";

export type Track = { watching: boolean; h: number; m: number; s: number; season: number; episode: number; note: string };
const empty: Track = { watching: true, h: 0, m: 0, s: 0, season: 1, episode: 1, note: "" };
const two = (n: number) => String(n).padStart(2, "0");
export const clock = (t: Track) => `${two(t.h)}:${two(t.m)}:${two(t.s)}`;

export default function Notes({ item, value, onSave, onClose }: {
  item: Detail; value?: Track; onSave: (t: Track) => void; onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [t, setT] = useState<Track>(value ?? empty);

  useEffect(() => {
    ref.current?.showModal();
    const root = document.documentElement;
    root.style.overflow = "hidden";
    return () => { root.style.overflow = ""; };
  }, []);

  const num = (key: "h" | "m" | "s" | "season" | "episode", label: string, min: number, max: number) => (
    <label>{label}
      <input type="number" inputMode="numeric" min={min} max={max} value={t[key] || (min ? "" : 0)} required
        onFocus={(e) => e.target.select()} onChange={(e) => setT({ ...t, [key]: +e.target.value })} />
    </label>
  );

  return (
    <dialog ref={ref} onClose={onClose} className="notes" {...backdrop}>
      <form onSubmit={(e) => { e.preventDefault(); onSave(t); ref.current?.close(); }}>
        <h2>{item.name}</h2>
        <label className="check">
          <input type="checkbox" checked={t.watching} onChange={(e) => setT({ ...t, watching: e.target.checked })} />
          Sedang ditonton
        </label>
        {item.kind === "tv" && <div className="fields">{num("season", "Season", 1, 99)}{num("episode", "Episode", 1, 999)}</div>}
        <div className="fields">{num("h", "Jam", 0, 99)}{num("m", "Menit", 0, 59)}{num("s", "Detik", 0, 59)}</div>
        <label>Catatan
          <textarea rows={4} maxLength={500} value={t.note} onChange={(e) => setT({ ...t, note: e.target.value })} />
        </label>
        <div className="fields">
          <button type="button" className="btn" onClick={() => ref.current?.close()}>Batal</button>
          <button className="btn on">Simpan</button>
        </div>
      </form>
    </dialog>
  );
}
