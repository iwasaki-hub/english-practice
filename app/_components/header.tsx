import Link from "next/link";
import { MobileSidebar } from "./sidebar";
import AccountLink from "./account-link";
import SavedPhrases from "./saved-phrases";

export default function Header() {
  return (
    <header className="flex border-b border-[#dde4d9] items-center justify-between px-3 py-2 wide:px-8 wide:py-[30px]">
      <div className="flex items-center gap-1">
        <MobileSidebar />
        <Link href="/" aria-label="Phrase home" className="font-bold flex min-h-11 items-center gap-1 text-[22px] tracking-[-1.3px] text-[#20644d] wide:gap-[9px] wide:text-[29px]">
          <svg className="size-8 wide:size-[38px]" fill="none" strokeLinecap="round" width="38" height="38" viewBox="0 0 40 40" aria-hidden="true">
            <path fill="currentColor" stroke="none" d="M2 19a18 17 0 1 1 10 15L3 38l2-10Q2 24 2 19"/>
            <path stroke="white" strokeWidth="3" d="M12 16h16M12 23h10"/>
          </svg>
          Phrase
        </Link>
      </div>
      <div className="flex items-center gap-1 sm:gap-3">
        <SavedPhrases />
        <AccountLink />
      </div>
    </header>
  );
}
