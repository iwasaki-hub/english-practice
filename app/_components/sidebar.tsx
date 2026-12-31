import { Drawer, StudyMenu } from "./study-menu";

export default function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-[#dde4d9] px-4 py-10 lg:block">
      <StudyMenu />
    </aside>
  );
}

export function MobileSidebar() {
  return <Drawer />;
}
