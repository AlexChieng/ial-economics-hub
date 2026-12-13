import { loadFlashcards } from "@/lib/loadData";
import FlashcardClient from "@/components/FlashcardClient";

export default function FlashcardsPage() {
  const d = loadFlashcards();
  return <FlashcardClient themes={d.themes} total={d.total} />;
}
