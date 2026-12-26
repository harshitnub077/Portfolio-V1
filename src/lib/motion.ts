import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import type Lenis from "lenis";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin);

/** The one smooth-scroll instance, so the menu and links can pause or steer it. */
export const scroll: { lenis: Lenis | null } = { lenis: null };

export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function goTo(hash: string) {
  const target = document.querySelector<HTMLElement>(hash);
  if (!target) return;
  if (scroll.lenis) scroll.lenis.scrollTo(target, { duration: 1.6, force: true });
  else target.scrollIntoView();
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
