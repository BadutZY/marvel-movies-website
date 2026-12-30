# Marvel Komik

1. `npm install`
2. Salin `.env.example` menjadi `.env.local`, isi TMDB_API_KEY (API Key v3, gratis di themoviedb.org, menu Settings lalu API).
3. `npm run dev`, buka http://localhost:3000

Tanpa API key, poster diganti sampul teks dan trailer dibuka lewat pencarian YouTube.
Data judul ada di `lib/titles.ts`. Tahun latar cerita adalah perkiraan.
