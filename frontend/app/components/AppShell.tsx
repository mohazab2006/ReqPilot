"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CSSProperties,
  PointerEvent,
  ReactNode,
  useEffect,
  useState,
} from "react";
import AiChat from "@/app/components/AiChat";

const navItems = [
  { href: "/workspace", label: "Home" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/artifacts", label: "Artifacts" },
  { href: "/artifact-types", label: "Artifact Types" },
  { href: "/relationships", label: "Relationships" },
];

type AppShellProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  showChatPanel?: boolean;
};

export default function AppShell({
  title,
  subtitle,
  children,
  showChatPanel = true,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isFloatingChatOpen, setIsFloatingChatOpen] = useState(false);
  const [floatingChatSize, setFloatingChatSize] = useState({
    width: 440,
    height: 620,
  });
  const [isAuthenticated] = useState(() => {
    if (typeof window === "undefined") {
      return false;
    }

    return localStorage.getItem("isLoggedIn") === "true";
  });
  const [email] = useState(() => {
    if (typeof window === "undefined") {
      return "team member";
    }

    return localStorage.getItem("userEmail") ?? "team member";
  });

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, router]);

  function handleLogout() {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userEmail");
    router.push("/login");
  }

  function handleResizeStart(event: PointerEvent<HTMLButtonElement>) {
    event.preventDefault();

    const startX = event.clientX;
    const startY = event.clientY;
    const startWidth = floatingChatSize.width;
    const startHeight = floatingChatSize.height;

    function handlePointerMove(moveEvent: globalThis.PointerEvent) {
      const nextWidth = startWidth + (startX - moveEvent.clientX);
      const nextHeight = startHeight + (startY - moveEvent.clientY);

      setFloatingChatSize({
        width: Math.min(Math.max(nextWidth, 340), window.innerWidth - 48),
        height: Math.min(Math.max(nextHeight, 420), window.innerHeight - 128),
      });
    }

    function handlePointerUp() {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    }

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
  }

  const floatingChatStyle = {
    "--floating-chat-width": `${floatingChatSize.width}px`,
    "--floating-chat-height": `${floatingChatSize.height}px`,
  } as CSSProperties;

  if (!isAuthenticated) {
    return (
      <div className="app-loading" role="status">
        <div>
          <span className="brand-mark">R</span>
          <strong>Opening workspace</strong>
          <small>Checking your session...</small>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand-lockup" href="/workspace">
          <span className="brand-mark">R</span>
          <span>
            <strong>ReqSpace</strong>
            <small>Requirements</small>
          </span>
        </Link>

        <nav className="sidebar-nav" aria-label="Workspace navigation">
          {navItems.map((item) => (
            <Link
              className={pathname === item.href ? "nav-link active" : "nav-link"}
              href={item.href}
              key={item.href}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="workspace-frame">
        <header className="workspace-header">
          <div>
            <p className="eyebrow">Hackathon workspace</p>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          <div className="workspace-actions">
            <span className="user-pill">{email}</span>
            <button className="secondary-button" onClick={handleLogout} type="button">
              Log out
            </button>
          </div>
        </header>

        <main className="workspace-full">
          <div className="workspace-main">{children}</div>
        </main>
      </div>

      {showChatPanel ? (
        <>
          {isFloatingChatOpen ? (
            <aside
              className="floating-ai-panel"
              aria-label="Project AI assistant"
              style={floatingChatStyle}
            >
              <button
                className="floating-ai-resize"
                type="button"
                onPointerDown={handleResizeStart}
                aria-label="Resize assistant"
              />
              <div className="floating-ai-toolbar">
                <span>Project assistant</span>
                <small>Resize from top-left</small>
                <button
                  className="icon-button"
                  type="button"
                  onClick={() => setIsFloatingChatOpen(false)}
                >
                  Close
                </button>
              </div>
              <AiChat variant="panel" />
            </aside>
          ) : null}

          <button
            className="ai-launcher"
            type="button"
            onClick={() => setIsFloatingChatOpen((current) => !current)}
            aria-expanded={isFloatingChatOpen}
            aria-label="Open ReqSpace assistant"
          >
            R
          </button>
        </>
      ) : null}
    </div>
  );
}
