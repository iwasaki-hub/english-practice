import { ReviewList } from "../_components/review-list";
import { Check, SpellCheck, X } from "lucide-react";

export const metadata = { title: "Common Mistakes | Phrase" };

const mistakes = [
  ["Where my gate is?", "Where is my gate?", "In a direct question, put “is” before “my gate”."],
  ["A table for two peoples.", "A table for two people.", "“People” is already plural."],
  ["How did you slept?", "How did you sleep?", "Use the base form of the verb after “did”."],
];

export default function CommonMistakes() {
  return (
    <main className="mx-auto w-[92%] max-w-3xl py-8 wide:py-16">
      <h1 className="mb-8 flex items-center gap-3 font-serif text-3xl font-bold wide:text-4xl">
        <SpellCheck className="text-brand" size={30} /> Common Mistakes
      </h1>
      <ReviewList field="mistakes" />
      <ul className="space-y-4">
        {mistakes.map(([wrong, correct, explanation]) => (
          <li key={correct} className="rounded-3xl border border-[#dde4d9] bg-white p-5 wide:p-7">
            <p className="flex items-center gap-3 text-red-800">
              <X size={18} /><span className="sr-only">Incorrect: </span>{wrong}
            </p>
            <p className="mt-2 flex items-center gap-3 text-lg font-bold text-brand">
              <Check size={18} /><span className="sr-only">Correct: </span>{correct}
            </p>
            <p className="mt-4 border-t border-[#dde4d9] pt-4">{explanation}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
