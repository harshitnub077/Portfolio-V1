"use client";

import { START, stage } from "@/components/stage";
import { ScrollTrigger, SplitText, calm, gsap, scroll, useGSAP } from "@/lib/motion";

/** Every scroll-driven moment on the home page, in page order (pins must be created top to bottom). */
export function HomeMotion() {
  useGSAP(() => {
    const all = gsap.utils.toArray<HTMLElement>;
    if (calm()) {
      Object.assign(stage, START, { intro: 1 });
      // Without motion the cloud is simply a picture at the top of the page
      ScrollTrigger.create({ trigger: ".hero", start: "bottom 60%", onEnter: () => (stage.off = 1), onLeaveBack: () => (stage.off = 0) });
      return;
    }
    document.documentElement.classList.add("moving");
    Object.assign(stage, START, { intro: stage.intro });
    /** Ties one of the stage's numbers to a stretch of scroll. */
    const tie = (key: keyof typeof START, vars: ScrollTrigger.Vars) => gsap.fromTo(stage, { [key]: 0 }, { [key]: 1, ease: "none", scrollTrigger: { scrub: true, ...vars } });
    const mm = gsap.matchMedia();

    mm.add({ wide: "(min-width: 861px)", narrow: "(max-width: 860px)" }, (context) => {
      const wide = context.conditions!.wide;

      /* ---- Hero: letters rise, then lean away from the pointer by changing width ---- */
      const letters = all(".hero h1 b");
      gsap.fromTo(letters, { yPercent: 118 }, { yPercent: 0, duration: 1.3, stagger: 0.035, ease: "power4.out", delay: 0.25 });
      gsap.fromTo(letters, { "--w": 75 }, { "--w": 100, duration: 1.6, stagger: 0.04, ease: "expo.out", delay: 0.45 });
      gsap.from(".hero-copy > *", { autoAlpha: 0, y: 24, duration: 0.9, stagger: 0.1, delay: 1, ease: "power3.out" });

      let stretch: ((e: PointerEvent) => void) | null = null;
      if (wide && window.matchMedia("(hover: hover)").matches) {
        const set = letters.map((l) => gsap.quickTo(l, "--w", { duration: 0.7, ease: "power3.out" }));
        const row = document.querySelector(".hero h1")!;
        let ready = false;
        gsap.delayedCall(2.6, () => (ready = true));
        stretch = (e) => {
          if (!ready) return;
          const box = row.getBoundingClientRect();
          if (box.bottom < 0) return;
          const close = Math.max(0, 1 - Math.abs(e.clientY - (box.top + box.height / 2)) / 420);
          const pull = letters.map((_, i) => Math.exp(-(((e.clientX - box.left) / box.width - (i + 0.5) / letters.length) ** 2) / 0.012));
          const mean = pull.reduce((a, b) => a + b, 0) / pull.length;
          pull.forEach((p, i) => set[i](100 + (p - mean) * 34 * close));
        };
        window.addEventListener("pointermove", stretch, { passive: true });
      }
      gsap.to(".hero h1", { yPercent: 60, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

      /* ---- Statement: words light up while the samurai comes apart into strategies ---- */
      const words = SplitText.create(".statement p", { type: "words" });
      tie("enter", { trigger: ".statement", start: "top bottom", end: "top top" });
      gsap
        .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".statement", start: "top top", end: "+=150%", pin: true, scrub: 0.4 } })
        .fromTo(words.words, { opacity: 0.13 }, { opacity: 1, stagger: 0.1, duration: 0.3 })
        .to(words.words, { opacity: 0, y: -40, stagger: 0.012, duration: 0.3, ease: "power1.in" }, ">0.5")
        .fromTo(stage, { dissolve: 0 }, { dissolve: 1, duration: 1.2 }, "<");

      /* ---- WorldQuant: ninety strategies, one survivor ---- */
      const steps = all(".quant-step");
      const lines = steps.slice(0, 2).map((s) => SplitText.create(s.querySelectorAll("h2, p"), { type: "lines", mask: "lines", linesClass: "line" }));
      const quant = gsap.timeline({ scrollTrigger: { trigger: ".quant", start: "top top", end: "+=320%", pin: true, scrub: 0.5 } });
      gsap.set(steps.slice(1), { autoAlpha: 0 });
      quant
        .fromTo(lines[0].lines, { yPercent: 110 }, { yPercent: 0, stagger: 0.05, duration: 0.5, ease: "power3.out" })
        .to(lines[0].lines, { yPercent: -110, stagger: 0.04, duration: 0.4, ease: "power3.in" }, ">0.6")
        .set(steps[0], { autoAlpha: 0 })
        .set(steps[1], { autoAlpha: 1 })
        .fromTo(lines[1].lines, { yPercent: 110 }, { yPercent: 0, stagger: 0.05, duration: 0.5, ease: "power3.out" })
        .fromTo(stage, { survive: 0 }, { survive: 1, duration: 1, ease: "power1.inOut" }, "<0.2")
        .to(lines[1].lines, { yPercent: -110, stagger: 0.04, duration: 0.4, ease: "power3.in" }, ">0.4")
        .set(steps[1], { autoAlpha: 0 })
        .set(steps[2], { autoAlpha: 1 })
        .fromTo(".fact", { autoAlpha: 0, y: 70 }, { autoAlpha: 1, y: 0, stagger: 0.18, duration: 0.6, ease: "power3.out" })
        .fromTo(".fact strong", { "--w": 75 }, { "--w": 125, stagger: 0.18, duration: 0.7, ease: "power2.out" }, "<")
        .to({}, { duration: 0.5 });
      tie("lab", { trigger: ".testing", start: "top bottom", end: "top 50%" });

      /* ---- ToxGraph: the cloud becomes a molecule ---- */
      tie("tox", { trigger: ".tox", start: "top 55%", end: "top top" });
      gsap.from(".dots li", { autoAlpha: 0, x: 40, stagger: 0.08, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: ".dots", start: "top 80%" } });
      gsap.from(".dots b", { left: "0%", stagger: 0.08, duration: 1.3, ease: "power4.out", scrollTrigger: { trigger: ".dots", start: "top 80%" } });
      tie("chart", wide ? { trigger: ".tox .dots", start: "top 85%", end: "top 55%" } : { trigger: ".tox-copy", start: "top 62%", end: "top 34%" });

      /* ---- Gallery: sideways on wide screens, stacked on phones ---- */
      const track = document.querySelector<HTMLElement>(".gallery-track")!;
      if (wide) {
        const travel = () => track.scrollWidth - window.innerWidth;
        const slide = gsap.to(track, {
          x: () => -travel(), ease: "none",
          scrollTrigger: { trigger: ".gallery", start: "top top", end: () => `+=${travel()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
        });
        all(".card").forEach((card) => {
          gsap.fromTo(card.querySelector(".card-inner"), { xPercent: -4 }, { xPercent: 4, ease: "none", scrollTrigger: { trigger: card, containerAnimation: slide, start: "left right", end: "right left", scrub: true } });
          gsap.fromTo(card.querySelector("h3"), { "--w": 75 }, { "--w": 125, ease: "none", scrollTrigger: { trigger: card, containerAnimation: slide, start: "left 95%", end: "left 25%", scrub: true } });
        });
      } else {
        all(".card").forEach((card) => {
          gsap.fromTo(card.querySelector("h3"), { "--w": 75 }, { "--w": 118, ease: "none", scrollTrigger: { trigger: card, start: "top 90%", end: "top 30%", scrub: true } });
          gsap.from(card.querySelector(".card-picture"), { clipPath: "inset(18% 10% 18% 10%)", ease: "none", scrollTrigger: { trigger: card, start: "top 95%", end: "top 35%", scrub: true } });
        });
      }

      /* ---- Open source: the number swells, the titles run with your scroll speed ---- */
      gsap.fromTo(".count b", { "--w": 75, yPercent: 24 }, { "--w": 125, yPercent: 0, stagger: 0.12, ease: "none", scrollTrigger: { trigger: ".count", start: "top 95%", end: "top 25%", scrub: 0.4 } });
      const belts = all(".belt > div").map((belt, i) => gsap.fromTo(belt, { xPercent: i ? -50 : 0 }, { xPercent: i ? 0 : -50, duration: 70, ease: "none", repeat: -1 }));
      const speed = { v: 1 };
      const settle = gsap.to(speed, { v: 1, duration: 1.1, ease: "power2.out", paused: true, onUpdate: () => belts.forEach((b) => b.timeScale(speed.v)) });
      ScrollTrigger.create({
        trigger: ".belts", start: "top bottom", end: "bottom top",
        onToggle: (self) => belts.forEach((b) => b.paused(!self.isActive)),
        onUpdate: () => {
          const v = scroll.lenis?.velocity ?? 0;
          if (Math.abs(v) < 2) return;
          speed.v = gsap.utils.clamp(-9, 9, v / 5 + Math.sign(v));
          settle.invalidate().restart();
        },
      });

      /* ---- The year: the cloud becomes the real contribution terrain ---- */
      tie("year", { trigger: ".year", start: "top 60%", end: "top top" });
      tie("turn", { trigger: ".year", start: "top top", end: "+=120%", pin: true, scrub: 0.5 });
      tie("path", { trigger: ".path", start: "top bottom", end: "top 45%" });

      /* ---- Experience: rules draw, names stretch as they pass the middle ---- */
      all(".job").forEach((job) => {
        gsap.from(job.querySelector("hr"), { scaleX: 0, duration: 1.2, ease: "power4.inOut", scrollTrigger: { trigger: job, start: "top 88%" } });
        gsap.fromTo(job.querySelector("h3"), { "--w": 75 }, { "--w": wide ? 125 : 112, ease: "none", scrollTrigger: { trigger: job, start: "top 90%", end: "top 40%", scrub: true } });
      });
      gsap.fromTo(".portrait img", { scale: 1.3 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".portrait", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.from(".portrait", { clipPath: "inset(100% 0% 0% 0%)", duration: 1.3, ease: "power4.inOut", scrollTrigger: { trigger: ".portrait", start: "top 80%" } });

      /* ---- Contact: the samurai gathers again ---- */
      tie("contact", { trigger: ".contact", start: "top 70%", end: "top 4%" });
      gsap.fromTo(".contact h2 b", { "--w": 75, yPercent: 60 }, { "--w": 118, yPercent: 0, stagger: 0.05, ease: "none", scrollTrigger: { trigger: ".contact", start: "top 75%", end: "top 5%", scrub: 0.4 } });

      /* ---- Ordinary headings and paragraphs ---- */
      all("[data-rise]").forEach((el) => {
        SplitText.create(el, {
          type: "lines", mask: "lines", linesClass: "line", autoSplit: true,
          onSplit: (self) => gsap.from(self.lines, { yPercent: 105, duration: 1.1, stagger: 0.09, ease: "power4.out", scrollTrigger: { trigger: el, start: "top 86%" } }),
        });
      });
      gsap.set("[data-fade]", { autoAlpha: 0, y: 34 });
      ScrollTrigger.batch("[data-fade]", { start: "top 90%", once: true, onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.07, ease: "power3.out" }) });

      return () => {
        if (stretch) window.removeEventListener("pointermove", stretch);
      };
    });

    /* ---- Magnetic email link ---- */
    const magnet = document.querySelector<HTMLElement>(".mail");
    const cleanups: (() => void)[] = [];
    if (magnet && window.matchMedia("(hover: hover)").matches) {
      const x = gsap.quickTo(magnet, "x", { duration: 0.8, ease: "elastic.out(1, 0.5)" });
      const y = gsap.quickTo(magnet, "y", { duration: 0.8, ease: "elastic.out(1, 0.5)" });
      const move = (e: PointerEvent) => {
        const box = magnet.getBoundingClientRect();
        x((e.clientX - box.left - box.width / 2) * 0.12);
        y((e.clientY - box.top - box.height / 2) * 0.35);
      };
      const leave = () => {
        x(0);
        y(0);
      };
      magnet.addEventListener("pointermove", move);
      magnet.addEventListener("pointerleave", leave);
      cleanups.push(() => {
        magnet.removeEventListener("pointermove", move);
        magnet.removeEventListener("pointerleave", leave);
      });
    }
    document.fonts.ready.then(() => ScrollTrigger.refresh());

    return () => {
      cleanups.forEach((f) => f());
      mm.revert();
      document.documentElement.classList.remove("moving");
    };
  });

  return null;
}
