"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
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
  const [email] = useState(() => {
    if (typeof window === "undefined") {
      return "team member";
    }

    return localStorage.getItem("userEmail") ?? "team member";
  });

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (!isLoggedIn) {
      router.push("/login");
    }
  }, [router]);

  function handleLogout() {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userEmail");
    router.push("/login");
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

        <main className={showChatPanel ? "workspace-grid" : "workspace-full"}>
          <div className="workspace-main">{children}</div>
          {showChatPanel ? (
            <aside className="workspace-chat">
              <AiChat variant="panel" />
            </aside>
          ) : null}
        </main>
      </div>
    </div>
  );
}
