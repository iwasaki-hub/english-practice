import StatusPanel from "./status-panel";

export const metadata = { title: "Connection Status | Phrase" };

export default function ConnectionPage() {
  return (
    <main className="mx-auto w-[92%] max-w-2xl py-8 wide:py-16">
      <h1 className="mb-6 font-serif text-3xl font-bold tracking-tight wide:text-4xl">Connection Status</h1>
      <StatusPanel />
      <section className="mt-6 rounded-2xl border border-[#dedfd2] p-5 text-sm">
        <h2 className="font-bold">Learning data sync · Not set up</h2>
        <p className="mt-2 leading-relaxed">
          These checks test access to Supabase services. Your study history and bookmarks are not yet synced through Supabase.
        </p>
      </section>
    </main>
  );
}
