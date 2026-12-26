"use client";

import { calm, gsap, useGSAP } from "@/lib/motion";

export function CaseMotion() {
  useGSAP(() => {
    if (calm()) return;
    const letters = gsap.utils.toArray<HTMLElement>(".case h1 b");
    gsap.fromTo(letters, { yPercent: 118, "--w": 75 }, { yPercent: 0, "--w": 112, duration: 1.3, stagger: 0.035, ease: "power4.out", delay: 0.35 });
    gsap.from(".case header > p, .case-links", { autoAlpha: 0, y: 26, duration: 0.9, stagger: 0.1, delay: 0.8, ease: "power3.out" });
    gsap.from(".case-picture", { clipPath: "inset(12% 14% 12% 14%)", ease: "none", scrollTrigger: { trigger: ".case-picture", start: "top 95%", end: "top 25%", scrub: true } });
    gsap.fromTo(".next span", { "--w": 75 }, { "--w": 125, ease: "none", scrollTrigger: { trigger: ".next", start: "top bottom", end: "top 35%", scrub: true } });
    gsap.fromTo(".contact h2 b", { "--w": 75, yPercent: 60 }, { "--w": 118, yPercent: 0, stagger: 0.05, ease: "none", scrollTrigger: { trigger: ".contact", start: "top 85%", end: "top 25%", scrub: 0.4 } });
  });
  return null;
}
