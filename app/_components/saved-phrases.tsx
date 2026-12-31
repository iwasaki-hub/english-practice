"use client";

import { Bookmark, X } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { phrasePath } from "../_lib/phrases";

import { useBookmarks } from "../_lib/bookmarks";

export default function SavedPhrases() {
  const dialog = useRef<HTMLDialogElement>(null);
  const saved = useBookmarks();

  return (
    <>
      <button
        className="size-11 gap-1 rounded-full p-1.5 sm:w-auto text-xs wide:gap-[9px] wide:p-[11px] wide:text-sm"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <Bookmark size={22} />
        <span className="sr-only sm:not-sr-only">Saved Phrases</span>
      </button>
      <dialog
        className="practice-sheet sm:max-w-[440px]"
        ref={dialog}
        aria-label="Saved Phrases"
      >
        <button className="float-right -mt-2 -mr-2 size-11 rounded-full" aria-label="Close" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <h2 className="mt-1.5 mb-6 text-lg font-bold">Saved Phrases</h2>
        {!saved.length && <p className="text-sm">No saved phrases yet.</p>}
        {saved.map(phrase => (
          <Link
            key={phrase.id}
            href={phrasePath(phrase)}
            className="flex flex-wrap items-center gap-2 border-t border-[#ddd] py-4 font-semibold hover:bg-black/5"
            onNavigate={() => dialog.current?.close()}
          >
            <span lang="en">{phrase.text}</span>
            <small>{phrase.hint}</small>
          </Link>
        ))}
      </dialog>
    </>
  );
}
