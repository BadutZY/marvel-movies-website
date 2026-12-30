export type Kind = "movie" | "tv";
export type Title = { id: string; kind: Kind; name: string; year: number; story: number; phase: number; u: Universe[]; q?: string };
export type Universe = "marvel" | "xmen";
export type Detail = Title & { poster?: string; overview?: string; rating?: number; trailer?: string; date?: string };

// judul|tahun rilis|tahun latar|fase
const films = `Iron Man|2008|2010|1;The Incredible Hulk|2008|2011|1;Iron Man 2|2010|2011|1;Thor|2011|2011|1;Captain America: The First Avenger|2011|1943|1;The Avengers|2012|2012|1;Iron Man 3|2013|2012|2;Thor: The Dark World|2013|2013|2;Captain America: The Winter Soldier|2014|2014|2;Guardians of the Galaxy|2014|2014|2;Avengers: Age of Ultron|2015|2015|2;Ant-Man|2015|2015|2;Captain America: Civil War|2016|2016|3;Doctor Strange|2016|2016|3;Guardians of the Galaxy Vol. 2|2017|2014|3;Spider-Man: Homecoming|2017|2016|3;Thor: Ragnarok|2017|2017|3;Black Panther|2018|2017|3;Avengers: Infinity War|2018|2018|3;Ant-Man and the Wasp|2018|2018|3;Captain Marvel|2019|1995|3;Avengers: Endgame|2019|2023|3;Spider-Man: Far From Home|2019|2024|3;Black Widow|2021|2016|4;Shang-Chi and the Legend of the Ten Rings|2021|2024|4;Eternals|2021|2024|4;Spider-Man: No Way Home|2021|2024|4;Doctor Strange in the Multiverse of Madness|2022|2024|4;Thor: Love and Thunder|2022|2025|4;Black Panther: Wakanda Forever|2022|2025|4;Ant-Man and the Wasp: Quantumania|2023|2025|5;Guardians of the Galaxy Vol. 3|2023|2025|5;The Marvels|2023|2026|5;Deadpool & Wolverine|2024|2024|5;Captain America: Brave New World|2025|2027|5;Thunderbolts*|2025|2027|5;The Fantastic Four: First Steps|2025|1964|6;Spider-Man: Brand New Day|2026|2028|6;Avengers: Doomsday|2026|2028|6`;
const series = `WandaVision|2021|2023|4;The Falcon and the Winter Soldier|2021|2024|4;Loki|2021|2012|4;What If...?|2021|2008|4;Hawkeye|2021|2024|4;Moon Knight|2022|2025|4;Ms. Marvel|2022|2025|4;She-Hulk: Attorney at Law|2022|2025|4;Secret Invasion|2023|2026|5;Echo|2024|2025|5;Agatha All Along|2024|2026|5;Daredevil: Born Again|2025|2026|5;Ironheart|2025|2025|5;Eyes of Wakanda|2025|1200|6;Marvel Zombies|2025|2028|6;Wonder Man|2026|2027|6;VisionQuest|2026|2027|6`;

// X-Men: tahun latar adalah perkiraan. Kolom ke-4 (opsional) = nama pencarian di TMDB
const xfilms = `X-Men|2000|2003;X2|2003|2003;X-Men: The Last Stand|2006|2006;X-Men Origins: Wolverine|2009|1979;X-Men: First Class|2011|1962;The Wolverine|2013|2013;X-Men: Days of Future Past|2014|1973;Deadpool|2016|2016;X-Men: Apocalypse|2016|1983;Logan|2017|2029;Deadpool 2|2018|2018;Dark Phoenix|2019|1992;The New Mutants|2020|2020`;
const xseries = `Legion|2017|2017;The Gifted|2017|2017`;

const parse = (s: string, kind: Kind, u: Universe): Title[] =>
  s.split(";").map((row) => {
    const [name, year, story, extra] = row.split("|");
    const marvel = u === "marvel";
    return {
      id: `${kind}-${name}`, kind, name, year: +year, story: +story,
      phase: marvel ? +extra : 0, q: marvel ? undefined : extra,
      // Deadpool & Wolverine masuk dua semesta, status tontonnya tetap satu
      u: name === "Deadpool & Wolverine" ? ["marvel", "xmen"] : [u],
    };
  });
export const titles = [
  ...parse(films, "movie", "marvel"), ...parse(series, "tv", "marvel"),
  ...parse(xfilms, "movie", "xmen"), ...parse(xseries, "tv", "xmen"),
];
