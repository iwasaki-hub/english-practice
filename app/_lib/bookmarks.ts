import { useLearning } from "./learning";
import { phrases } from "./phrases";

export function useBookmarks() {
  const { bookmarks } = useLearning();
  return phrases.filter(phrase => bookmarks.includes(phrase.id));
}
