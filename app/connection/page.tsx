import SyncStatus from "./sync-status";
import StatusPanel from "./status-panel";

export const metadata = { title: "Connection Status | Phrase" };

export default function ConnectionPage() {
  return (
    <main className="mx-auto w-[92%] max-w-2xl py-8 wide:py-16">
      <h1 className="mb-6 font-serif text-3xl font-bold tracking-tight wide:text-4xl">Connection Status</h1>
      <StatusPanel />
      <SyncStatus />
    </main>
  );
}
