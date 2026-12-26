"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { links, profile, sections } from "@/content/site";
import { ScrollTrigger, calm, goTo, gsap, scroll, useGSAP } from "@/lib/motion";

/** Smooth scroll, the full-screen menu, the page curtain and the cursor label: everything that outlives a page. */
export function Shell() {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const menu = useRef<gsap.core.Timeline | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const covered = useRef(false);
  const path = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (calm()) return;
    const lenis = new Lenis({ lerp: 0.11 });
    scroll.lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    // The bar steps aside while you read down, and returns as soon as you scroll up
    let hidden = false;
    lenis.on("scroll", ({ scroll: y, direction }: Lenis) => {
      const hide = direction === 1 && y > 300;
      if (hide === hidden || !direction) return;
      hidden = hide;
      gsap.to(".bar", { yPercent: hide ? -110 : 0, duration: 0.6, ease: "power3.out", overwrite: true });
    });
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      scroll.lenis = null;
    };
  }, []);

  useGSAP(
    () => {
      const quick = calm() ? 0.001 : 1;
      menu.current = gsap
        .timeline({ paused: true, defaults: { ease: "power4.inOut" } })
        .set(".menu", { visibility: "visible" })
        .fromTo(".menu", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9 * quick })
        .fromTo(".menu-big a span", { yPercent: 115 }, { yPercent: 0, duration: 0.9 * quick, stagger: 0.055 * quick, ease: "power4.out" }, 0.38 * quick)
        .fromTo(".menu-small > *", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5 * quick, stagger: 0.05 * quick, ease: "power2.out" }, 0.7 * quick);

      // A label that trails the pointer over anything marked data-cursor
      if (calm() || !window.matchMedia("(hover: hover)").matches) return;
      const label = root.current!.querySelector<HTMLElement>(".cursor")!;
      gsap.set(label, { xPercent: -50, yPercent: -50, scale: 0 });
      const x = gsap.quickTo(label, "x", { duration: 0.45, ease: "power3.out" });
      const y = gsap.quickTo(label, "y", { duration: 0.45, ease: "power3.out" });
      let current: Element | null = null;
      const move = (e: PointerEvent) => {
        x(e.clientX);
        y(e.clientY);
        const over = (e.target as Element).closest?.("[data-cursor]") ?? null;
        if (over === current) return;
        current = over;
        if (over) label.textContent = over.getAttribute("data-cursor");
        gsap.to(label, { scale: over ? 1 : 0, duration: 0.45, ease: over ? "back.out(1.8)" : "power3.out", overwrite: "auto" });
      };
      window.addEventListener("pointermove", move, { passive: true });
      return () => window.removeEventListener("pointermove", move);
    },
    { scope: root },
  );

  useEffect(() => {
    if (open) {
      scroll.lenis?.stop();
      menu.current?.timeScale(1).play();
      root.current?.querySelector<HTMLElement>(".menu a")?.focus({ preventScroll: true });
    } else {
      scroll.lenis?.start();
      menu.current?.timeScale(1.6).reverse();
    }
  }, [open]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpen(false);
        button.current?.focus();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  // Lift the curtain once the next page is in place
  useEffect(() => {
    if (!covered.current) return;
    covered.current = false;
    const hash = window.location.hash;
    if (hash) requestAnimationFrame(() => goTo(hash));
    else scroll.lenis?.scrollTo(0, { immediate: true, force: true });
    gsap.to(".curtain i", { yPercent: -101, duration: 0.8, stagger: 0.06, ease: "power4.inOut", delay: 0.1 });
  }, [path]);

  // Internal links glide on the same page and draw the curtain between pages
  useEffect(() => {
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target === "_blank" || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname.includes(".")) return;
      if (url.pathname === window.location.pathname) {
        if (!url.hash && url.pathname !== "/") return;
        e.preventDefault();
        setOpen(false);
        window.history.replaceState(null, "", url.hash || url.pathname);
        setTimeout(() => (url.hash ? goTo(url.hash) : scroll.lenis ? scroll.lenis.scrollTo(0, { duration: 1.6, force: true }) : window.scrollTo(0, 0)), 0);
        return;
      }
      if (calm()) return setOpen(false);
      e.preventDefault();
      covered.current = true;
      gsap.fromTo(".curtain i", { y: 0, yPercent: 101 }, {
        yPercent: 0, duration: 0.65, stagger: 0.06, ease: "power4.inOut",
        onComplete: () => {
          setOpen(false);
          router.push(url.pathname + url.hash, { scroll: !url.hash });
        },
      });
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [router]);

  return (
    <div ref={root}>
      <header className="bar" onFocus={() => gsap.to(".bar", { yPercent: 0, duration: 0.3, overwrite: true })}>
        <Link href="/" aria-label="Harshit Kudhial, home">
          HK
        </Link>
        <button ref={button} type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((v) => !v)}>
          {open ? "Close" : "Menu"}
        </button>
      </header>
      <div id="menu" className="menu" inert={!open}>
        <nav className="menu-big" aria-label="Sections">
          {sections.map((s) => (
            <Link key={s.id} href={`/#${s.id}`}>
              <span>{s.label}</span>
            </Link>
          ))}
        </nav>
        <div className="menu-small">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <a href={profile.resume} target="_blank">
            Résumé
          </a>
          {links.map((l) => (
            <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer">
              {l.label}
            </a>
          ))}
        </div>
      </div>
      <div className="curtain" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="cursor" aria-hidden="true" />
    </div>
  );
}
