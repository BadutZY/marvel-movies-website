import Catalog from "./catalog";
import { titles } from "@/lib/titles";
import { withDetail } from "@/lib/tmdb";

export default async function Page() {
  return <Catalog items={await Promise.all(titles.map(withDetail))} />;
}
