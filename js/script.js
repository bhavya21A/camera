const header = document.querySelector("[data-header]");
const navToggle = document.querySelector("[data-nav-toggle]");
const navMenu = document.querySelector("[data-nav-menu]");
const revealItems = document.querySelectorAll(".reveal");
const compare = document.querySelector("[data-compare]");

const setHeader = () => {
  if (!header) return;
  header.classList.toggle("scrolled", window.scrollY > 12);
};

setHeader();
window.addEventListener("scroll", setHeader, { passive: true });

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const open = navMenu.classList.toggle("open");
    navToggle.classList.toggle("active", open);
    navToggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("nav-open", open);
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      navToggle.classList.remove("active");
      navToggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("nav-open");
    });
  });
}

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

if (compare) {
  const range = compare.querySelector("[data-compare-range]");
  const afterWrap = compare.querySelector("[data-after-wrap]");
  const handle = compare.querySelector("[data-compare-handle]");

  const updateCompare = (value) => {
    afterWrap.style.width = `${value}%`;
    handle.style.left = `${value}%`;
  };

  updateCompare(range.value);
  range.addEventListener("input", (event) => updateCompare(event.target.value));
}

const labStage = document.querySelector("[data-lab-stage]");
const labControls = document.querySelectorAll("[data-lab-mode]");

if (labStage && labControls.length) {
  const labPhoneTitle = document.querySelector("[data-lab-phone-title]");
  const labPhoneCopy = document.querySelector("[data-lab-phone-copy]");
  const labStatus = document.querySelector("[data-lab-status]");
  const labLinks = {
    capture: [".link-phone"],
    studio: [".link-phone", ".link-monitor", ".link-drive"],
    field: [".link-phone", ".link-cloud"]
  };
  const labCopy = {
    capture: {
      phoneTitle: "Live Lumera View",
      phoneCopy: "Touch focus, remote shutter, and portrait preview from your mobile.",
      title: "Mobile-first control",
      body: "Use the device you already carry to direct a camera built for serious image quality."
    },
    studio: {
      phoneTitle: "Director Mode",
      phoneCopy: "Route calibrated previews to monitors while RAW files mirror to the lab drive.",
      title: "Wireless studio sync",
      body: "Camera, monitor, storage, and client review stay linked without cables crossing the set."
    },
    field: {
      phoneTitle: "Selects Ready",
      phoneCopy: "Send small review files instantly while the full-resolution originals stay protected.",
      title: "Field transfer without compromise",
      body: "Mobile speed handles delivery while Lumera quality stays intact for the final grade."
    }
  };

  const setLabMode = (mode) => {
    const copy = labCopy[mode];
    labStage.dataset.mode = mode;
    if (labPhoneTitle) labPhoneTitle.textContent = copy.phoneTitle;
    if (labPhoneCopy) labPhoneCopy.textContent = copy.phoneCopy;
    if (labStatus) {
      labStatus.querySelector("strong").textContent = copy.title;
      labStatus.querySelector("span").textContent = copy.body;
    }

    labStage.querySelectorAll(".lab-link").forEach((link) => link.classList.remove("active"));
    labLinks[mode].forEach((selector) => {
      const link = labStage.querySelector(selector);
      if (link) link.classList.add("active");
    });

    labControls.forEach((control) => {
      const active = control.dataset.labMode === mode;
      control.classList.toggle("active", active);
      control.setAttribute("aria-selected", String(active));
    });
  };

  labControls.forEach((control) => {
    control.addEventListener("click", () => setLabMode(control.dataset.labMode));
  });

  setLabMode("capture");
}

const initHeroFallback = () => {
  const hero = document.querySelector("[data-hero]");
  const stage = document.querySelector(".hero-product-stage");
  const camera = document.querySelector("[data-hero-camera]");
  const copy = document.querySelector("[data-hero-copy]");
  const ring = document.querySelector("[data-focus-ring]");
  const callouts = document.querySelectorAll("[data-callout]");
  const note = document.querySelector(".scroll-note");

  if (!hero || !camera || window.matchMedia("(max-width: 780px)").matches) return;

  const render = () => {
    const rect = hero.getBoundingClientRect();
    const progress = Math.min(Math.max(-rect.top / (hero.offsetHeight - window.innerHeight), 0), 1);
    const descend = progress < 0.32 ? progress / 0.32 : 1;
    const focus = progress > 0.24 && progress < 0.68 ? Math.sin(((progress - 0.24) / 0.44) * Math.PI) : 0;
    const restore = progress > 0.68 ? (progress - 0.68) / 0.32 : 0;

    const x = 20 - descend * 10 - focus * 17 + restore * 16;
    const y = 5 + descend * 18 - focus * 8 - restore * 13;
    const scale = 0.94 + focus * 1.08 - restore * 0.98;
    const rotate = -2 + descend * 1.2;

    const heroVisible = rect.bottom > 0 && rect.top < window.innerHeight;
    if (stage) stage.style.opacity = heroVisible ? "1" : "0";
    camera.style.transform = `translate3d(${x}vw, ${y}vh, 0) scale(${scale}) rotate(${rotate}deg)`;
    camera.style.filter = `contrast(${1.12 + focus * 0.08}) saturate(${0.86 + focus * 0.18}) drop-shadow(0 42px 90px rgba(0, 0, 0, 0.82))`;
    if (copy) copy.style.opacity = String(Math.max(0.18, 1 - focus * 0.72));
    if (ring) {
      ring.style.opacity = String(focus);
      ring.style.transform = `translate(-50%, -50%) scale(${0.72 + focus * 0.72})`;
    }
    callouts.forEach((callout, index) => {
      const delay = index * 0.12;
      const local = Math.min(Math.max((focus - delay) / 0.7, 0), 1);
      callout.style.opacity = String(local);
      callout.style.transform = `translateY(${18 - local * 18}px)`;
    });
    if (note) note.style.opacity = String(Math.max(0, 1 - progress * 3.4));

    requestAnimationFrame(render);
  };

  render();
};

const initGsapHero = () => {
  const hero = document.querySelector("[data-hero]");
  const stage = document.querySelector(".hero-product-stage");
  const camera = document.querySelector("[data-hero-camera]");
  const copy = document.querySelector("[data-hero-copy]");
  const ring = document.querySelector("[data-focus-ring]");
  const callouts = document.querySelectorAll("[data-callout]");
  const note = document.querySelector(".scroll-note");

  if (!hero || !camera || !window.gsap || !window.ScrollTrigger || window.matchMedia("(max-width: 780px)").matches) {
    initHeroFallback();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: hero,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.9
    }
  });

  timeline
    .to(camera, { x: "10vw", y: "23vh", scale: 1.02, rotation: -0.8, ease: "power2.out", duration: 1 })
    .to(copy, { opacity: 0.3, y: -28, ease: "power1.out", duration: 0.7 }, 0.35)
    .to(camera, { x: "-7vw", y: "15vh", scale: 2.05, rotation: 0, filter: "contrast(1.2) saturate(1.04) drop-shadow(0 52px 110px rgba(0, 0, 0, 0.86))", ease: "power2.inOut", duration: 1.15 }, 0.9)
    .to(ring, { opacity: 1, scale: 1.42, ease: "power2.out", duration: 0.55 }, 1.2)
    .to(callouts, { opacity: 1, y: 0, stagger: 0.12, ease: "power2.out", duration: 0.65 }, 1.35)
    .to(camera, { x: "19vw", y: "6vh", scale: 0.96, rotation: -2, filter: "contrast(1.12) saturate(0.86) drop-shadow(0 42px 90px rgba(0, 0, 0, 0.82))", ease: "power2.inOut", duration: 1.25 }, 2.35)
    .to(copy, { opacity: 1, y: 0, ease: "power1.out", duration: 0.75 }, 2.65)
    .to([ring, callouts], { opacity: 0, y: 18, ease: "power1.out", duration: 0.55 }, 2.55);

  if (stage) {
    ScrollTrigger.create({
      trigger: hero,
      start: "top bottom",
      end: "bottom top",
      onEnter: () => gsap.to(stage, { opacity: 1, duration: 0.2 }),
      onEnterBack: () => gsap.to(stage, { opacity: 1, duration: 0.2 }),
      onLeave: () => gsap.to(stage, { opacity: 0, duration: 0.2 }),
      onLeaveBack: () => gsap.to(stage, { opacity: 0, duration: 0.2 })
    });
  }

  if (note) {
    gsap.to(note, {
      opacity: 0,
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "18% top",
        scrub: true
      }
    });
  }
};

window.addEventListener("load", initGsapHero);
