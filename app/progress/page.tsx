import Dashboard from "./dashboard";
import ProgressTitle from "./progress-title";

export const metadata = { title: "Daily Progress | Phrase" };

export default function ProgressPage() {
  return (
    <main className="mx-auto w-[92%] max-w-5xl py-8 wide:py-12">
      <ProgressTitle />
      <Dashboard />
    </main>
  );
}
