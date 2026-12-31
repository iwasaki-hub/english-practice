"use client";

import { Activity, BookOpen, ChartNoAxesCombined, NotebookPen, SpellCheck, Coffee, Plane, Sunrise, Utensils, ChevronDown, Menu, MessagesSquare, X, LayoutDashboard } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { situationPath, situations } from "../_lib/phrases";
import { useSelectedLayoutSegments } from "next/navigation";

const resources = [
  { slug: "learning-log", title: "Learning Log", icon: NotebookPen },
  { slug: "new-words", title: "New Words", icon: BookOpen },
  { slug: "common-mistakes", title: "Common Mistakes", icon: SpellCheck },
  { slug: "connection", title: "Connection Status", icon: Activity },
];

const icons = { Everyday: Coffee, Airport: Plane, Restaurant: Utensils, Morning: Sunrise };

function Section({ title, icon, children, expanded = false }: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  expanded?: boolean;
}) {
  return (
    <details open={expanded} className="group py-2">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl px-3 py-3 text-sm font-bold text-brand hover:bg-black/5 [&::-webkit-details-marker]:hidden">
        {icon}
        {title}
        <ChevronDown size={16} className="ml-auto group-open:rotate-180" />
      </summary>
      {children}
    </details>
  );
}

export function StudyMenu({ onSelect }: { onSelect?: () => void }) {
  const [section, slug] = useSelectedLayoutSegments();
  const category = section === "situations" ? slug?.split("/")[0] : undefined;

  return (
    <nav aria-label="Study menu" className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 divide-y divide-[#dde4d9] overflow-y-auto overscroll-contain lg:min-h-auto lg:overflow-visible">
        <div className="pb-2">
          <Link href="/dashboard" onNavigate={onSelect} aria-current={section === "dashboard" ? "page" : undefined}
            className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-bold text-brand hover:bg-black/5 aria-[current=page]:bg-[#e4efdf]">
            <LayoutDashboard size={19} /> Dashboard
          </Link>
        </div>
        <Section title="Situations" icon={<MessagesSquare size={19} />} expanded>
          <ul className="space-y-1 py-1">
            {situations.map(name => {
              const Icon = icons[name];
              return (
                <li key={name}>
                  <Link
                    href={situationPath(name)}
                    aria-current={name.toLowerCase() === category ? "true" : undefined}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm hover:bg-black/5 aria-[current=true]:bg-[#e4efdf] aria-[current=true]:font-bold aria-[current=true]:text-brand"
                    onNavigate={onSelect}
                  >
                    <Icon size={17} />
                    {name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </Section>
        {resources.map(({ slug, title, icon: Icon }) => (
          <div key={slug} className="py-2">
            <Link
              href={"/" + slug}
              aria-current={section === slug ? "page" : undefined}
              onNavigate={onSelect}
              className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-bold text-brand hover:bg-black/5 aria-[current=page]:bg-[#e4efdf]"
            >
              <Icon size={19} />
              {title}
            </Link>
          </div>
        ))}
      </div>
      <div className="sticky bottom-0 shrink-0 border-t border-[#dde4d9] bg-[#fcfbf6] py-4">
        <Link
          href="/progress"
          aria-current={section === "progress" ? "page" : undefined}
          onNavigate={onSelect}
          className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-bold text-brand hover:bg-black/5 aria-[current=page]:bg-[#e4efdf]"
        >
          <ChartNoAxesCombined size={19} />
          Daily Progress
        </Link>
      </div>
    </nav>
  );
}

export function Drawer() {
  const drawer = useRef<HTMLDialogElement>(null);
  const close = () => drawer.current?.close();

  return (
    <>
      <button className="size-11 rounded-full lg:hidden" aria-label="Open menu"
        aria-haspopup="dialog" onClick={() => drawer.current?.showModal()}>
        <Menu size={22} />
      </button>
      <dialog
        ref={drawer}
        aria-label="Menu"
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-[90vw] bg-[#fcfbf6] flex-col px-4 pt-[max(12px,env(safe-area-inset-top))] pb-[env(safe-area-inset-bottom)] text-inherit open:flex backdrop:bg-[#1235]"
        onClick={event => {
          if (event.clientX > event.currentTarget.getBoundingClientRect().right) close();
        }}
      >
        <button className="mb-2 ml-auto size-11 shrink-0 rounded-full" aria-label="Close menu" onClick={close}>
          <X size={22} />
        </button>
        <StudyMenu onSelect={close} />
      </dialog>
    </>
  );
}
