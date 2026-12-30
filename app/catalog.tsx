"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Detail, Universe } from "@/lib/titles";
import Timeline from "./timeline";
import { backdrop } from "./backdrop";
import Notes, { clock, type Track } from "./notes";

const icons = {
  check: "M4 12l5 5L20 6",
  close: "M6 6l12 12M18 6L6 18",
  play: "M7 4l13 8-13 8z",
  pen: "M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3",
  theme: "M12 3a9 9 0 1 0 0 18zM12 3a9 9 0 0 1 0 18",
};
const Icon = ({ n }: { n: keyof typeof icons }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={icons[n]} /></svg>
);
const tabs = [["marvel", "Marvel Universe"], ["xmen", "X-Men Universe"], ["list", "Checklist"]] as const;
const types = [["all", "Semua"], ["movie", "Film"], ["tv", "Series"]] as const;
const orders = [["year", "Tahun rilis"], ["story", "Latar cerita"]] as const;
const universes = [["marvel", "Marvel"], ["xmen", "X-Men"]] as const;
type Tab = (typeof tabs)[number][0];

export default function Catalog({ items }: { items: Detail[] }) {
  const [tab, setTab] = useState<Tab>("marvel");
  const [year, setYear] = useState("");
  const [story, setStory] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"year" | "story">("year");
  const [status, setStatus] = useState("all");
  const [type, setType] = useState("all");
  const [listUni, setListUni] = useState<Universe>("marvel");
  const [seen, setSeen] = useState<string[]>([]);
  const [open, setOpen] = useState<Detail | null>(null);
  const [track, setTrack] = useState<Record<string, Track>>({});
  const [edit, setEdit] = useState<Detail | null>(null);
  useEffect(() => {
    try { setTrack(JSON.parse(localStorage.getItem("track") || "{}")); } catch {}
  }, []);
  const store = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
  const saveTrack = (id: string, t: Track) => {
    const next = { ...track, [id]: t };
    setTrack(next);
    store("track", next);
    if (t.watching && seen.includes(id)) {
      const rest = seen.filter((x) => x !== id);
      setSeen(rest);
      store("seen", rest);
    }
  };
  const [playing, setPlaying] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const upRef = useRef<HTMLButtonElement>(null);
  const lastY = useRef(0);
  const memory = useRef<Partial<Record<Tab, { y: number; year: string; story: string; type: string }>>>({});
  const switchTab = (k: Tab) => {
    if (k === tab) return;
    memory.current[tab] = { y: scrollY, year, story, type };
    setType(memory.current[k]?.type ?? "all");
    setYear(memory.current[k]?.year ?? "");
    setStory(memory.current[k]?.story ?? "");
    setTab(k);
  };
  useLayoutEffect(() => {
    scrollTo({ top: memory.current[tab]?.y ?? 0, behavior: "instant" });
    lastY.current = scrollY;
    navRef.current?.classList.remove("hide");
  }, [tab]);
  useEffect(() => {
    const onScroll = () => {
      const y = Math.max(0, scrollY), nav = navRef.current!;
      upRef.current!.classList.toggle("show", y > 600);
      if (Math.abs(y - lastY.current) < 6) return;
      nav.classList.toggle("hide", y > lastY.current && nav.getBoundingClientRect().top <= 0);
      lastY.current = y;
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    try { setSeen(JSON.parse(localStorage.getItem("seen") || "[]")); } catch {}
  }, []);
  useEffect(() => {
    if (!open) return;
    setPlaying(false);
    dialog.current?.showModal();
    const root = document.documentElement;
    root.style.overflow = "hidden";
    return () => { root.style.overflow = ""; };
  }, [open]);

  const toggle = useCallback((id: string) => {
    setTrack((old) => {
      if (!old[id]?.watching) return old;
      const next = { ...old, [id]: { ...old[id], watching: false } };
      try { localStorage.setItem("track", JSON.stringify(next)); } catch {}
      return next;
    });
    setSeen((old) => {
      const next = old.includes(id) ? old.filter((x) => x !== id) : [...old, id];
      try { localStorage.setItem("seen", JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);
  const flipTheme = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
  };

  const uni: Universe = tab === "list" ? listUni : tab;
  const inUni = items.filter((i) => i.u.includes(uni));
  const pool = inUni.filter((i) => type === "all" || i.kind === type);
  const pickType = (k: string) => { setType(k); setYear(""); setStory(""); };
  const years = (k: "year" | "story") => [...new Set(pool.map((i) => i[k]))].sort((a, b) => a - b);
  const shown = useMemo(() => pool
    .filter((i) => (!year || i.year === +year) && (!story || i.story === +story))
    .filter((i) => i.name.toLowerCase().includes(query.toLowerCase()))
    .filter((i) => tab !== "list" || status === "all" || (status === "watching" ? !!track[i.id]?.watching
      : status === "seen" ? seen.includes(i.id) : !seen.includes(i.id) && !track[i.id]?.watching))
    .sort((a, b) => a[sort] - b[sort]),
    [items, tab, type, listUni, year, story, query, status, sort, seen, track]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <header>
        <div className="top">
          <span className="logo"><img src="/icon.svg" alt="" width={28} height={28} />Marvel Komik</span>
          <button className="btn" onClick={flipTheme} aria-label="Ganti tema"><Icon n="theme" /></button>
        </div>
        <h1>Semua aksi, <em>satu rak komik</em></h1>
        <p>Jelajahi film dan series, tonton trailernya, lalu tandai yang sudah kamu tonton.</p>
      </header>
      <main data-u={uni}>
        <nav className="tabs" ref={navRef}>
          {tabs.map(([k, label]) => (
            <button key={k} className={`btn ${k} ${tab === k ? "on" : ""}`} aria-pressed={tab === k} onClick={() => switchTab(k)}>{label}</button>
          ))}
        </nav>
        {tab === "list" && (
          <div className="unis" role="group" aria-label="Semesta">
            {universes.map(([k, label]) => {
              const all = items.filter((i) => i.u.includes(k));
              const done = all.filter((i) => seen.includes(i.id)).length;
              return (
                <button key={k} className={`btn uni ${k} ${listUni === k ? "on" : ""}`} aria-pressed={listUni === k}
                  onClick={() => { setListUni(k); pickType("all"); }}>
                  <strong>{label}</strong>
                  <span>{done} dari {all.length} ditonton</span>
                  <span className="bar"><i style={{ width: `${(done / all.length) * 100}%` }} /></span>
                </button>
              );
            })}
          </div>
        )}
        <div className="switches">
          <div className="pills" role="group" aria-label="Jenis">
            {types.map(([k, label]) => (
              <button key={k} className={type === k ? "on" : ""} aria-pressed={type === k} onClick={() => pickType(k)}>
                {label} <small>{inUni.filter((i) => k === "all" || i.kind === k).length}</small>
              </button>
            ))}
          </div>
          <div className="pills" role="group" aria-label={tab === "list" ? "Urutan" : "Timeline"}>
            {orders.map(([k, label]) => (
              <button key={k} className={sort === k ? "on" : ""} aria-pressed={sort === k} onClick={() => setSort(k)}>{label}</button>
            ))}
          </div>
        </div>
        <div className="filters">
          <input placeholder="Cari judul" aria-label="Cari judul" value={query} onChange={(e) => setQuery(e.target.value)} />
          <select aria-label="Tahun rilis" value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="">Semua tahun rilis</option>
            {years("year").map((y) => <option key={y}>{y}</option>)}
          </select>
          <select aria-label="Tahun latar cerita" value={story} onChange={(e) => setStory(e.target.value)}>
            <option value="">Semua tahun cerita</option>
            {years("story").map((y) => <option key={y}>{y}</option>)}
          </select>
        </div>
        {uni === "xmen" && sort === "story" && <p className="note">Tahun latar X-Men adalah perkiraan, karena garis waktu filmnya tidak selalu konsisten.</p>}
        {tab === "list" && (
          <div className="filters">
            {([["all", "Semua"], ["watching", "Sedang ditonton"], ["seen", "Sudah"], ["unseen", "Belum"]] as const).map(([k, label]) => (
              <button key={k} className={`btn ${status === k ? "on" : ""}`} aria-pressed={status === k} onClick={() => setStatus(k)}>{label}</button>
            ))}
          </div>
        )}
        {shown.length === 0 && <p className="empty">Tidak ada judul yang cocok. Coba ubah filternya.</p>}
        {tab !== "list" ? (
          <Timeline key={tab + type + year + story + sort + query} items={shown} by={sort} seen={seen} onOpen={setOpen} onToggle={toggle} />
        ) : (
        <ul className="grid" key={listUni + type + year + story + sort + status}>
          {shown.map((i, n) => {
            const watched = seen.includes(i.id);
            return (
              <li key={i.id} style={{ animationDelay: `${Math.min(n, 12) * 45}ms` }}>
                <button className="cover" onClick={() => setOpen(i)}>
                  {(i.poster ? <img src={i.poster} alt={`Poster ${i.name}`} loading="lazy" /> : <span className="blank">{i.name}</span>)}
                  <strong>{i.name}</strong>
                  <small>Rilis {i.year}, latar {i.story}</small>
                </button>
                {(track[i.id]?.watching || track[i.id]?.note) && (
                  <div className="info">
                    {track[i.id].watching && (
                      <>
                        <span className="tag">Sedang ditonton</span>
                        <span className="time">{clock(track[i.id])}</span>
                        {i.kind === "tv" && <span>Season {track[i.id].season}, Episode {track[i.id].episode}</span>}
                      </>
                    )}
                    {track[i.id].note && <p>{track[i.id].note}</p>}
                  </div>
                )}
                <div className="actions">
                  <button className={`btn mark ${watched ? "seen" : ""}`} aria-pressed={watched} onClick={() => toggle(i.id)}
                    aria-label={watched ? "Sudah ditonton" : "Tandai sudah ditonton"}>
                    {watched && <Icon n="check" />}{watched ? "Sudah" : track[i.id]?.watching ? "Selesai" : "Belum"}
                  </button>
                  <button className="btn edit" onClick={() => setEdit(i)} aria-label={`Catatan ${i.name}`} title="Catatan"><Icon n="pen" /></button>
                </div>
              </li>
            );
          })}
        </ul>
        )}
      </main>
      <footer>Situs penggemar, tidak berafiliasi dengan Marvel. Poster dan trailer dari TMDB dan YouTube. Produk ini memakai API TMDB tetapi tidak didukung atau disertifikasi oleh TMDB.</footer>
      <button ref={upRef} className="btn up" aria-label="Kembali ke atas" onClick={() => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}>
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 20V5M5 12l7-7 7 7" /></svg>
      </button>
      {edit && <Notes key={edit.id} item={edit} value={track[edit.id]} onSave={(t) => saveTrack(edit.id, t)} onClose={() => setEdit(null)} />}
      <dialog ref={dialog} onClose={() => setOpen(null)} {...backdrop}>
        {open && (
          <article>
            <button className="btn x" onClick={() => dialog.current?.close()} aria-label="Tutup"><Icon n="close" /></button>
            <h2>{open.name}</h2>
            {open.trailer ? (
              <div className="player">
              {
              !playing ? (
                <button className="facade" onClick={() => setPlaying(true)} aria-label="Putar trailer">
                  <img src={`https://i.ytimg.com/vi/${open.trailer}/hqdefault.jpg`} alt="" decoding="async" />
                  <span className="btn on"><Icon n="play" />Putar trailer</span>
                </button>
              ) : <iframe src={`https://www.youtube-nocookie.com/embed/${open.trailer}?autoplay=1`} title={`Trailer ${open.name}`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />}</div>
            ) : (
              <a className="btn on" target="_blank" rel="noreferrer" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${open.name} ${open.year} official trailer`)}`}><Icon n="play" />Cari trailer di YouTube</a>
            )}
            <p className="meta">
              <span>{open.kind === "movie" ? "Film" : "Series"}</span>{open.phase > 0 && <span>Fase {open.phase}</span>}
              <span>Rilis {open.date || open.year}</span><span>Latar sekitar {open.story}</span>
              {open.rating && <span>Skor {open.rating.toFixed(1)}</span>}
            </p>
            <p>{open.overview || "Sinopsis muncul setelah API key TMDB diisi."}</p>
          </article>
        )}
      </dialog>
    </>
  );
}
