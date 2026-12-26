"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { Menu, Moon, Search, Sun } from "lucide-react";
import { links, profile, projects, sections } from "@/content/site";

type Item = { label: string; hint: string; href: string };

const ITEMS: Item[] = [
  ...sections.map((s) => ({ label: s.label, hint: "Section", href: `/#${s.id}` })),
  ...projects.map((p) => ({ label: p.name, hint: "Project", href: `/projects/${p.slug}` })),
  { label: "Résumé", hint: "PDF", href: profile.resume },
  { label: "Email me", hint: profile.email, href: `mailto:${profile.email}` },
  ...links.map((l) => ({ label: l.label, hint: "Profile", href: l.href })),
];

export function SiteNav() {
  const { resolvedTheme, setTheme } = useTheme();
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);

  const found = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? ITEMS.filter((i) => `${i.label} ${i.hint}`.toLowerCase().includes(q)) : ITEMS;
  }, [query]);

  const open = () => {
    setQuery("");
    setCursor(0);
    dialog.current?.showModal();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggle = () => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || calm) return setTheme(next);
    document.startViewTransition(() => {
      document.documentElement.classList.remove("light", "dark");
      document.documentElement.classList.add(next);
      setTheme(next);
    });
  };

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = found.length || 1;
      const next = (cursor + (e.key === "ArrowDown" ? 1 : n - 1)) % n;
      setCursor(next);
      document.getElementById(`jump-${next}`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      document.getElementById(`jump-${cursor}`)?.click();
    }
  };

  return (
    <header className="nav">
      <Link href="/" className="seal" aria-label="Harshit Kudhial, home">
        HK
      </Link>
      <nav aria-label="Sections">
        {sections.map((s) => (
          <Link key={s.id} href={`/#${s.id}`}>
            {s.label}
          </Link>
        ))}
      </nav>
      <div className="nav-tools">
        <button type="button" onClick={open} aria-label="Search and jump" title="Search (⌘K)">
          <Search className="wide" aria-hidden="true" />
          <Menu className="narrow" aria-hidden="true" />
        </button>
        <button type="button" onClick={toggle} aria-label="Switch between day and night" title="Day / night">
          <Moon className="in-day" aria-hidden="true" />
          <Sun className="in-night" aria-hidden="true" />
        </button>
      </div>

      <dialog
        ref={dialog}
        className="jump"
        aria-label="Jump to"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        onKeyDown={onListKey}
      >
        <div className="jump-body">
          <input
            autoFocus
            id="jump-input"
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="jump-list"
            aria-activedescendant={found.length ? `jump-${cursor}` : undefined}
            aria-label="Search the site"
            placeholder="Where to?"
            autoComplete="off"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCursor(0);
            }}
          />
          <ul id="jump-list" role="listbox" aria-label="Results">
            {found.map((item, i) => (
              <li key={item.label} role="option" aria-selected={i === cursor} onPointerMove={() => setCursor(i)}>
                <a
                  id={`jump-${i}`}
                  tabIndex={-1}
                  href={item.href}
                  {...(item.href.startsWith("http") || item.href.endsWith(".pdf") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  onClick={() => dialog.current?.close()}
                >
                  {item.label}
                  <span>{item.hint}</span>
                </a>
              </li>
            ))}
          </ul>
          {found.length === 0 && <p>Nothing here matches “{query}”.</p>}
        </div>
      </dialog>
    </header>
  );
}
