import type { Detail, Title } from "./titles";

async function get(path: string, params: Record<string, string>) {
  const q = new URLSearchParams({ ...params, api_key: process.env.TMDB_API_KEY! });
  const res = await fetch(`https://api.themoviedb.org/3${path}?${q}`, { next: { revalidate: 86400 } });
  if (!res.ok) throw new Error(`TMDB ${res.status}`);
  return res.json();
}

export async function withDetail(t: Title): Promise<Detail> {
  if (!process.env.TMDB_API_KEY) return t;
  try {
    const yearKey = t.kind === "movie" ? "primary_release_year" : "first_air_date_year";
    const query = t.q ?? t.name;
    let hit = (await get(`/search/${t.kind}`, { query, [yearKey]: String(t.year) })).results[0];
    // Cadangan: tanpa tahun, tetapi judulnya harus sama persis
    hit ??= (await get(`/search/${t.kind}`, { query })).results.find(
      (r: { title?: string; name?: string }) => (r.title ?? r.name)?.toLowerCase() === query.toLowerCase());
    if (!hit) return t;
    const videos = (await get(`/${t.kind}/${hit.id}/videos`, {})).results as { site: string; type: string; key: string }[];
    const yt = videos.filter((v) => v.site === "YouTube");
    return {
      ...t,
      poster: hit.poster_path ? `https://image.tmdb.org/t/p/w342${hit.poster_path}` : undefined,
      overview: hit.overview?.replace(/\s*[\u2013\u2014]\s*/g, ", "),
      rating: hit.vote_average || undefined,
      date: hit.release_date || hit.first_air_date,
      trailer: (yt.find((v) => v.type === "Trailer") ?? yt.find((v) => v.type === "Teaser"))?.key,
    };
  } catch {
    return t;
  }
}
