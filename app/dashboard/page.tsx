import Overview from "./overview";

export const metadata = { title: "Dashboard | Phrase" };

export default function DashboardPage() {
  return (
    <main className="mx-auto w-[92%] max-w-5xl py-7 wide:py-10">
      <h1 className="mb-5 font-serif text-3xl font-bold tracking-tight wide:text-4xl">Dashboard</h1>
      <Overview />
    </main>
  );
}
