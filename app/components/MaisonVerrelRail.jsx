"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { MessageCircle, Ruler, Sparkles, WandSparkles } from "lucide-react";
import "./maison-verrel.css";

const CDN =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/";
const sheetUrl = (file) =>
  `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(
    CDN + file
  )}&w=1360&q=85`;

const SHEETS = {
  side: sheetUrl("hf_20261113_115504_3ab92758-5854-4a1c-85db-ff8efd929e86.png"),
  front: sheetUrl("hf_20261113_115743_54dc8c72-0be0-4858-bd0c-10ecb399c16c.png"),
};

const GARMENTS = [
  { name: "Noir Tailored Blazer", side: [44, 619, 185], front: [79, 552, 175] },
  { name: "Ivory Belted Trench", side: [45, 860, 514], front: [76, 900, 511] },
  { name: "Oxblood Silk Slip", side: [45, 876, 834], front: [76, 913, 848] },
  { name: "Taupe Wool Blazer", side: [45, 606, 1169], front: [80, 550, 1179] },
  { name: "Champagne Bias Slip", side: [1024, 937, 177], front: [1024, 936, 177] },
  { name: "Pearl Silk Slip", side: [1024, 936, 511], front: [1024, 940, 513] },
  { name: "Taupe Belted Trench", side: [1024, 907, 825], front: [1024, 894, 851] },
  { name: "Oxblood Satin Gown", side: [1024, 962, 1166], front: [1024, 938, 1185] },
];

const GARMENT_ORDER = [0, 1, 2, 3, 4, 0, 5, 6, 7, 0, 4, 1, 2, 3, 5, 6, 7, 1, 4, 3];

const RAILS = {
  desktop: { top: 270, sag: 74, gap: 121, scale: 0.455, start: 113 },
  mobile: { top: 292, sag: 30, gap: 80, scale: 0.30, start: 46 },
};

function cropStyle(view, garmentIndex, scale) {
  const [y, height, hookX] = GARMENTS[garmentIndex][view];
  return {
    width: `${340 * scale}px`,
    height: `${(height + 6) * scale}px`,
    backgroundImage: `url("${SHEETS[view]}")`,
    backgroundSize: `${1360 * scale}px auto`,
    backgroundPosition: `${-(hookX - 170) * scale}px ${-y * scale}px`,
    backgroundRepeat: "no-repeat",
  };
}

function loadSheet(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      if (typeof image.decode === "function") {
        image.decode().then(() => resolve(image), reject);
      } else {
        resolve(image);
      }
    };
    image.onerror = () => reject(new Error(`Unable to load garment sheet: ${url}`));
    image.src = url;
  });
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function ArrowIcon() {
  return <svg viewBox="0 0 16 11" aria-hidden="true"><path d="M0 5.5h14m-4-4 4 4-4 4" /></svg>;
}

function StyleFitLogo() {
  return (
    <>
      <span className="stylefit-logo-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32">
          <path d="M15.5 4.5c1.2 7 2 7.8 9 9-7 1.2-7.8 2-9 9-1.2-7-2-7.8-9-9 7-1.2 7.8-2 9-9Z" />
          <path d="m25 4.5 1.1 2.9L29 8.5l-2.9 1.1L25 12.5l-1.1-2.9L21 8.5l2.9-1.1L25 4.5Z" />
        </svg>
      </span>
      <span className="stylefit-logo-copy">
        <strong>stylefit</strong>
        <span>AI WARDROBE STUDIO</span>
      </span>
    </>
  );
}

export default function MaisonVerrelRail() {
  const pageRef = useRef(null);
  const railZoneRef = useRef(null);
  const garmentRefs = useRef([]);
  const progressThumbRef = useRef(null);
  const rafRef = useRef(0);
  const introStartedRef = useRef(false);
  const hoverRef = useRef(null);
  const reducedMotionRef = useRef(false);
  const dragRef = useRef(null);
  const motionRef = useRef(GARMENT_ORDER.map(() => ({ angle: 0, velocity: 0, offset: 0 })));
  const scrollRef = useRef({ target: 0, current: 0, velocity: 0 });

  const [metrics, setMetrics] = useState({
    u: 1,
    mobile: false,
    width: 1440,
    height: 900,
    zoneTop: 230,
    ...RAILS.desktop,
  });
  const [introStarted, setIntroStarted] = useState(false);
  const [assetError, setAssetError] = useState("");
  const [hovered, setHovered] = useState(null);

  const updateMetrics = useCallback(() => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    if (!width || !height) return;
    const mobile = width <= 820;
    const u = mobile
      ? Math.min(width / 390, height / 780)
      : Math.min(width / 1440, height / 900);
    const rail = mobile ? RAILS.mobile : RAILS.desktop;
    const pageWidth = pageRef.current?.clientWidth || width;
    const next = {
      u,
      mobile,
      width: pageWidth,
      height,
      zoneTop: mobile ? 260 : 230,
      ...rail,
    };
    setMetrics(next);
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mediaQuery.matches;
    body.classList.add("maison-rail-active");
    updateMetrics();

    const startIntro = () => {
      if (introStartedRef.current) return;
      introStartedRef.current = true;
      html.classList.remove("is-loading");
      setIntroStarted(true);
    };

    const promises = Object.values(SHEETS).map(loadSheet);
    promises.forEach((promise) => {
      promise.catch((error) => {
        setAssetError("Some garment images could not be loaded. Check your connection and refresh.");
        console.error(error);
      });
    });

    const failsafe = window.setTimeout(startIntro, 2500);
    if (mediaQuery.matches) {
      window.clearTimeout(failsafe);
      startIntro();
    } else {
      Promise.all([...promises, document.fonts.ready]).then(
        () => {
          window.clearTimeout(failsafe);
          startIntro();
        },
        (error) => {
          setAssetError("Some garment images could not be loaded. Check your connection and refresh.");
          console.error(error);
        }
      );
    }

    const onMotionChange = (event) => {
      reducedMotionRef.current = event.matches;
      if (event.matches) {
        motionRef.current.forEach((item) => {
          item.angle = 0;
          item.velocity = 0;
        });
      }
    };
    const onResize = () => updateMetrics();
    mediaQuery.addEventListener?.("change", onMotionChange);
    window.addEventListener("resize", onResize);
    let observer;
    if (typeof ResizeObserver !== "undefined" && pageRef.current) {
      observer = new ResizeObserver(onResize);
      observer.observe(pageRef.current);
    }

    return () => {
      window.clearTimeout(failsafe);
      mediaQuery.removeEventListener?.("change", onMotionChange);
      window.removeEventListener("resize", onResize);
      observer?.disconnect();
      body.classList.remove("maison-rail-active");
    };
  }, [updateMetrics]);

  useEffect(() => {
    let previousFrame = performance.now();

    const tick = (now) => {
      const layout = metricsRef.current;
      const dt = Math.min(3, (now - previousFrame) / 16.667 || 1);
      previousFrame = now;
      const state = scrollRef.current;
      const pageWidth = pageRef.current?.clientWidth || window.innerWidth;
      const maxScroll = Math.max(0, (2 * layout.start + 19 * layout.gap) * layout.u - pageWidth);
      state.target = clamp(state.target, 0, maxScroll);
      const oldCurrent = state.current;
      state.current += (state.target - state.current) * (1 - Math.pow(1 - 0.085, dt));
      state.velocity = (state.current - oldCurrent) / dt;

      const hoveredIndex = hoverRef.current;
      const offsets = [0, 50, 24, 9, 0];
      GARMENT_ORDER.forEach((garmentIndex, index) => {
        const node = garmentRefs.current[index];
        if (!node) return;
        const motion = motionRef.current[index];
        const difference = hoveredIndex === null ? 0 : index - hoveredIndex;
        const desiredOffset = hoveredIndex === null
          ? 0
          : Math.sign(difference) *
            offsets[Math.min(Math.abs(difference), 4)] *
            (layout.scale / 0.48) *
            layout.u;
        motion.offset += (desiredOffset - motion.offset) * 0.16;

        const hookX = (layout.start + index * layout.gap) * layout.u - state.current + motion.offset;
        const t = (hookX - pageWidth / 2) / (pageWidth / 2);
        const hookY = (layout.top + layout.sag * (1 - t * t)) * layout.u - 3 * layout.u;
        node.style.transform = `translate3d(${hookX}px,${hookY - layout.zoneTop * layout.u}px,0)`;
        node.style.zIndex = hoveredIndex === index ? "5" : "1";

        if (!reducedMotionRef.current) {
          const targetAngle = clamp(-state.velocity * 0.22, -7, 7);
          motion.velocity += (targetAngle - motion.angle) * 0.05 * dt;
          motion.velocity *= Math.pow(0.88, dt);
          motion.angle += motion.velocity * dt;
        } else {
          motion.angle = 0;
        }
        const sway = node.querySelector(".garment-sway");
        if (sway) sway.style.transform = `rotate(${motion.angle}deg)`;
      });

      if (progressThumbRef.current) {
        const progress = maxScroll > 0 ? state.current / maxScroll : 0;
        progressThumbRef.current.style.left = `${progress * 42}%`;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const metricsRef = useRef(metrics);
  metricsRef.current = metrics;
  const hoveredRef = useRef(hovered);
  hoveredRef.current = hovered;

  useEffect(() => {
    if (!introStarted || reducedMotionRef.current) return undefined;
    const timers = GARMENT_ORDER.map((_, index) =>
      window.setTimeout(() => {
        motionRef.current[index].velocity += index % 2 === 0 ? 1.6 : -1.6;
      }, index * 70 + 420)
    );
    return () => timers.forEach(window.clearTimeout);
  }, [introStarted]);

  const setHover = (index) => {
    hoverRef.current = index;
    setHovered(index);
  };

  const maxScroll = useCallback(() =>
    Math.max(
      0,
      (2 * metrics.start + 19 * metrics.gap) * metrics.u -
        (pageRef.current?.clientWidth || metrics.width)
    ), [metrics.gap, metrics.start, metrics.u, metrics.width]);

  const onPointerEnter = (event, index) => {
    if (event.pointerType === "mouse" && !dragRef.current?.dragging) {
      setHover(index);
    }
  };

  const handlePointerDown = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      lastX: event.clientX,
      lastTime: performance.now(),
      startTarget: scrollRef.current.target,
      releaseVelocity: 0,
      dragging: false,
    };
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    if (!drag.dragging && Math.abs(dx) > 6) {
      drag.dragging = true;
      railZoneRef.current?.setPointerCapture(event.pointerId);
      setHover(null);
    }
    if (!drag.dragging) return;
    const now = performance.now();
    const elapsed = Math.max(1, now - drag.lastTime);
    drag.releaseVelocity = (event.clientX - drag.lastX) / elapsed;
    drag.lastX = event.clientX;
    drag.lastTime = now;
    scrollRef.current.target = clamp(
      drag.startTarget - dx * 1.15,
      0,
      maxScroll()
    );
  };

  const handlePointerUp = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (drag.dragging) {
      scrollRef.current.target = clamp(
        scrollRef.current.target - drag.releaseVelocity * 260,
        0,
        maxScroll()
      );
    }
    dragRef.current = null;
  };

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return undefined;
    const onWheel = (event) => {
      if (Math.abs(event.deltaY) >= Math.abs(event.deltaX)) return;
      event.preventDefault();
      scrollRef.current.target = clamp(
        scrollRef.current.target + event.deltaX * 0.9,
        0,
        maxScroll()
      );
    };
    page.addEventListener("wheel", onWheel, { passive: false });
    return () => page.removeEventListener("wheel", onWheel);
  }, [maxScroll]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "ArrowRight") {
        scrollRef.current.target = clamp(
          scrollRef.current.target + metrics.gap * metrics.u,
          0,
          maxScroll()
        );
      } else if (event.key === "ArrowLeft") {
        scrollRef.current.target = clamp(
          scrollRef.current.target - metrics.gap * metrics.u,
          0,
          maxScroll()
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [maxScroll, metrics.gap, metrics.u]);

  const stageClass = `rail-page${introStarted ? " intro-started" : ""}`;

  const renderCrop = (view, garmentIndex, scale, className) => (
    <div
      className={`garment-face ${className}`}
      style={{
        ...cropStyle(view, garmentIndex, scale),
        left: `${-170 * scale}px`,
        top: 0,
      }}
    />
  );

  return (
    <>
      <main
        ref={pageRef}
        id="home"
        className={stageClass}
        style={{ "--u": metrics.u }}
      >
        <div className="rail-stage">
          <header className="rail-nav">
            <Link className="rail-wordmark" href="/" aria-label="StyleFit AI Wardrobe Studio home">
              <StyleFitLogo />
            </Link>
          </header>

          <h1 className="rail-headline">
            <span className="headline-word word-one">Silhouettes</span>
            <span className="headline-word word-two">that</span>
            <span className="headline-word word-three">hang</span>
            <span className="headline-word word-four">right.</span>
          </h1>

          <svg
            className="rail-svg"
            width={metrics.width}
            height={metrics.height}
            viewBox={`0 0 ${metrics.width} ${metrics.height}`}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="rail-metal" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#E9DCBC" />
                <stop offset=".45" stopColor="#C2A877" />
                <stop offset="1" stopColor="#7F6743" />
              </linearGradient>
            </defs>
            <path d={railPath(metrics, 4 * metrics.u)} className="rail-shadow" />
            <path d={railPath(metrics, 0)} className="rail-tube" />
            <path d={railPath(metrics, -1.3 * metrics.u)} className="rail-highlight" />
          </svg>

          <div
            ref={railZoneRef}
            className="rail-zone"
            id="the-rail"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            {GARMENT_ORDER.map((garmentIndex, railIndex) => {
              const s = metrics.scale * metrics.u;
              const [, sideHeight] = GARMENTS[garmentIndex].side;
              const isHovered = hovered === railIndex;
              return (
                <div
                  key={`${railIndex}-${garmentIndex}`}
                  ref={(node) => { garmentRefs.current[railIndex] = node; }}
                  className={`rail-garment ${isHovered ? "is-hovered" : ""}`}
                  style={{
                    "--item": railIndex,
                    "--u": metrics.u,
                    "--drop-delay": `${railIndex * 70}ms`,
                  }}
                  onPointerEnter={(event) => onPointerEnter(event, railIndex)}
                  onPointerLeave={(event) => {
                    if (event.pointerType === "mouse" && hoveredRef.current === railIndex) setHover(null);
                  }}
                >
                  <div className="garment-drop">
                    <div className="garment-sway">
                      <div className="garment-lift">
                        {renderCrop("side", garmentIndex, s, "garment-side")}
                        {renderCrop("front", garmentIndex, s, "garment-front")}
                      </div>
                    </div>
                  </div>
                  <div
                    className="garment-shadow"
                    style={{
                      width: `${110 * (metrics.scale / 0.48) * metrics.u}px`,
                      top: `${(sideHeight + 6) * s + 4 * metrics.u}px`,
                    }}
                  />
                </div>
              );
            })}
          </div>

          <div className="rail-footer">
            <div className="rail-hint">
              <span className="hint-rule" />
              {hovered === null ? (
                <span className="hint-text">
                  {metrics.mobile ? "Drag the rail to explore" : "Hover to explore · drag to scroll"}
                </span>
              ) : (
                <span className="hover-label">
                  <strong>{GARMENTS[GARMENT_ORDER[hovered]].name}</strong>
                </span>
              )}
            </div>
            <div className="rail-progress" aria-hidden="true">
              <span ref={progressThumbRef} />
            </div>
          </div>

          {assetError && <p className="rail-error" role="alert">{assetError}</p>}
        </div>

      </main>

      <section className="website-intro" aria-labelledby="website-intro-title">
        <div className="website-intro-inner">
          <div className="website-intro-kicker">YOUR PERSONAL STYLE STUDIO</div>
          <h2 id="website-intro-title">StyleFit</h2>
          <p>Discover your style, try new looks, and find the fit that feels right.</p>
          <Link className="website-intro-link" href="/studio">
            Explore the studio <ArrowIcon />
          </Link>
        </div>
        <span className="website-intro-note" aria-hidden="true">STYLE · FIT · CONFIDENCE</span>
      </section>

      <section className="website-about" id="about">
        <div className="website-section-inner">
          <div className="website-kicker">ABOUT STYLEFIT</div>
          <div className="website-about-heading">
            <h2>Style should feel like you.</h2>
            <p>
              StyleFit brings your wardrobe and personal style together in one thoughtful space.
              Explore new looks, try pieces virtually, and keep your fit preferences close at hand.
            </p>
          </div>
          <div className="website-about-cards">
            <article>
              <span>01</span>
              <h3>Made personal</h3>
              <p>Start with your own style and the way you like to feel.</p>
            </article>
            <article>
              <span>02</span>
              <h3>Try with confidence</h3>
              <p>Explore a look in the StyleFit studio before you decide.</p>
            </article>
            <article>
              <span>03</span>
              <h3>Fit comes first</h3>
              <p>Keep your sizes and fit preferences together in one place.</p>
            </article>
          </div>
          <Link className="website-about-link" href="/studio">Explore the StyleFit studio <ArrowIcon /></Link>
        </div>
      </section>

      <section className="website-features" id="features">
        <div className="website-section-inner">
          <div className="website-kicker">THE STYLEFIT STUDIO</div>
          <div className="website-features-heading">
            <h2>Everything for your personal style.</h2>
            <p>Explore the tools inside StyleFit and open any feature directly.</p>
          </div>
          <div className="website-feature-grid">
            <Link className="website-feature-card" href="/studio?feature=tryon">
              <div className="website-feature-card-top">
                <span className="website-feature-number">01</span>
                <span className="website-feature-icon"><WandSparkles size={18} /></span>
              </div>
              <h3>Virtual try-on</h3>
              <p>Upload a photo, choose a garment, and preview a new look.</p>
              <span className="website-feature-action">Explore feature <ArrowIcon /></span>
            </Link>
            <Link className="website-feature-card" href="/studio?feature=style">
              <div className="website-feature-card-top">
                <span className="website-feature-number">02</span>
                <span className="website-feature-icon"><Sparkles size={18} /></span>
              </div>
              <h3>Style studio</h3>
              <p>Browse pieces and build looks around your personal taste.</p>
              <span className="website-feature-action">Explore feature <ArrowIcon /></span>
            </Link>
            <Link className="website-feature-card" href="/studio?feature=stylist">
              <div className="website-feature-card-top">
                <span className="website-feature-number">03</span>
                <span className="website-feature-icon"><MessageCircle size={18} /></span>
              </div>
              <h3>AI stylist</h3>
              <p>Get outfit inspiration for occasions, colours, and moods.</p>
              <span className="website-feature-action">Explore feature <ArrowIcon /></span>
            </Link>
            <Link className="website-feature-card" href="/studio?feature=profile">
              <div className="website-feature-card-top">
                <span className="website-feature-number">04</span>
                <span className="website-feature-icon"><Ruler size={18} /></span>
              </div>
              <h3>My measurements</h3>
              <p>Keep sizes and fit preferences together in your fit profile.</p>
              <span className="website-feature-action">Explore feature <ArrowIcon /></span>
            </Link>
          </div>
          <Link className="website-about-link" href="/studio">View the StyleFit studio <ArrowIcon /></Link>
        </div>
      </section>

      <section className="website-contact" id="contact">
        <div className="website-section-inner website-contact-inner">
          <div>
            <div className="website-kicker">LET&apos;S TALK STYLE</div>
            <h2>Have a question? Get in touch.</h2>
            <p>We’d love to hear what you think or help you get started.</p>
          </div>
          <a className="website-contact-link" href="mailto:stylefit@gmail.com">
            stylefit@gmail.com <ArrowIcon />
          </a>
        </div>
      </section>

      <footer className="website-footer">
        <Link className="website-footer-brand" href="/" aria-label="StyleFit AI Wardrobe Studio home">
          <StyleFitLogo />
        </Link>
        <span>Style that feels like you.</span>
        <Link href="/studio">Log In</Link>
      </footer>
    </>
  );
}

function railPath(metrics, yOffset = 0) {
  const width = metrics.width;
  const centerY = (metrics.top + metrics.sag) * metrics.u + yOffset;
  const edgeY = metrics.top * metrics.u + yOffset;
  return `M 0 ${edgeY} Q ${width / 2} ${2 * centerY - edgeY} ${width} ${edgeY}`;
}
