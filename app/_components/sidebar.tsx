import { Drawer, StudyMenu } from "./study-menu";

export default function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-[#dde4d9] flex-col px-4 pt-10 lg:flex">
      <StudyMenu />
    </aside>
  );
}

export function MobileSidebar() {
  return <Drawer />;
}
