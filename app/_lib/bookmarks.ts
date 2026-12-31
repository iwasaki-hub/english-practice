import { useSyncExternalStore } from "react";
import { phrases, type Phrase } from "./phrases";

const key = "phrase.saved";
const changed = "phrase:bookmarks";

function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener(changed, update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener(changed, update);
  };
}

function read() {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export function useBookmarks() {
  const snapshot = useSyncExternalStore(subscribe, read, () => "");
  const ids = new Set(snapshot.split(","));
  return phrases.filter(phrase => ids.has(phrase.id));
}

export function toggleBookmark(id: Phrase["id"]) {
  const ids = new Set((localStorage.getItem(key) ?? "").split(",").filter(Boolean));
  if (ids.has(id)) ids.delete(id);
  else ids.add(id);
  localStorage.setItem(key, [...ids].join(","));
  window.dispatchEvent(new Event(changed));
}
