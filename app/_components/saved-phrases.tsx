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
        className="gap-1 rounded-full p-1.5 text-xs wide:gap-[9px] wide:p-[11px] wide:text-sm"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <Bookmark size={22} />
        <span className="max-[380px]:sr-only">Saved Phrases</span>
      </button>
      <dialog
        className="m-auto w-[90%] max-w-[440px] rounded-[22px] p-7 text-inherit backdrop:bg-[#1235]"
        ref={dialog}
        aria-label="Saved Phrases"
      >
        <button className="float-right" aria-label="Close" onClick={() => dialog.current?.close()}>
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
