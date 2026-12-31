import VocabularyProgress from "../_components/vocabulary-progress";
import { ReviewList } from "../_components/review-list";
import { BookOpen } from "lucide-react";

export const metadata = { title: "New Words | Phrase" };

const words = [
  ["gate", "The place where you board a plane.", "Our flight leaves from gate 12."],
  ["recommend", "To suggest something you think is good.", "Which dessert do you recommend?"],
  ["running late", "Taking longer than planned.", "I’m running late. Can we meet at nine?"],
];

export default function NewWords() {
  return (
    <main className="mx-auto w-[92%] max-w-3xl py-8 wide:py-16">
      <h1 className="mb-8 flex items-center gap-3 font-serif text-3xl font-bold wide:text-4xl">
        <BookOpen className="text-brand" size={30} /> New Words
      </h1>
      <VocabularyProgress />
      <ReviewList field="words" />
      <dl className="space-y-4">
        {words.map(([word, meaning, example]) => (
          <div key={word} className="rounded-3xl border border-[#dde4d9] bg-white p-5 wide:p-7">
            <dt className="font-serif text-2xl font-bold">{word}</dt>
            <dd className="mt-1">{meaning}</dd>
            <dd className="mt-4 rounded-xl bg-[#e4efdf] px-4 py-3 text-brand">
              <span className="sr-only">Example: </span>“{example}”
            </dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
