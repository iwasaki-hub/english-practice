import Sidebar from "./_components/sidebar";
import Header from "./_components/header";
import "./globals.css";

export const metadata = {
  title: "Phrase | English Practice",
  description: "Practice everyday English phrases with audio.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        <div className="flex lg:min-h-[calc(100dvh-108px)]">
          <Sidebar />
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </body>
    </html>
  );
}
