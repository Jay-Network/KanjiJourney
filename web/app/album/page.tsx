import Album from "@/components/album";
import { albumSets } from "@/lib/album-sets";

export const metadata = { title: "My Kanji Album — KanjiJourney" };

export default function AlbumPage() {
  return <Album sets={albumSets()} />;
}
