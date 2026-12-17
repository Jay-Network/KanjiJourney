import Battle from "@/components/battle";
import { albumSets } from "@/lib/album-sets";

export const metadata = { title: "Battle — KanjiJourney" };

export default function BattlePage() {
  return <Battle sets={albumSets()} />;
}
