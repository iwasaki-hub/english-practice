import Dashboard from "./dashboard";

export const metadata = { title: "Daily Progress | Phrase" };

export default function ProgressPage() {
  return (
    <main className="mx-auto w-[92%] max-w-5xl py-8 wide:py-12">
      <h1 className="mb-6 font-serif text-3xl wide:text-4xl font-bold tracking-tight">Daily Progress</h1>
      <Dashboard />
    </main>
  );
}
