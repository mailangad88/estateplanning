"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { track } from "@/components/capture";
import { chatHiddenOn } from "@/lib/chat";
import "./chat.css";

// The chat's code (answers, search, lead form) loads only when someone opens it, so it is not in every page's first download.
const SiteChat = dynamic(() => import("@/components/SiteChat"), { ssr: false });
const loadChat = () => import("@/components/SiteChat");

/** The "Ask us" launcher. Same button as SiteChat's own; the first click loads the chat and opens it. */
export default function SiteChatLazy({ servedStates, firmPhone }: { servedStates: string[]; firmPhone: string }) {
  const pathname = usePathname();
  const [wanted, setWanted] = useState(false);
  if (chatHiddenOn(pathname)) return null;
  if (wanted) return <SiteChat servedStates={servedStates} firmPhone={firmPhone} startOpen />;
  return (
    <div className="site-chat no-print">
      <button
        type="button"
        className="site-chat__launcher"
        aria-haspopup="dialog"
        aria-expanded={false}
        onPointerEnter={() => void loadChat()}
        onFocus={() => void loadChat()}
        onClick={() => {
          setWanted(true);
          track("chat_open", { page_type: pathname?.split("/")[1] || "home" });
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
        </svg>
        <span>Questions? Ask us</span>
      </button>
    </div>
  );
}
