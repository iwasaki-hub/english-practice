import { LearningProvider } from "./_lib/learning";
import Sidebar from "./_components/sidebar";
import Header from "./_components/header";
import "./globals.css";

export const viewport = { viewportFit: "cover" };

export const metadata = {
  title: "Phrase | English Practice",
  description: "Practice everyday English phrases with audio.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col">
        <LearningProvider>
          <Header />
          <div className="flex flex-1">
            <Sidebar />
            <div className="min-w-0 flex-1 pb-[env(safe-area-inset-bottom)]">{children}</div>
          </div>
        </LearningProvider>
      </body>
    </html>
  );
}
