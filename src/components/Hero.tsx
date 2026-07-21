import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface HeroProps {
  isLoaded: boolean;
}

function AnimatedChar({
  char,
  isSpace,
}: {
  char: string;
  index?: number;
  isSpace: boolean;
}) {
  if (isSpace) {
    return (
      <span
        className="hero-char"
        style={{
          display: "inline-block",
          width: "0.25em",
        }}
      >
        &nbsp;
      </span>
    );
  }

  return (
    <span
      className="hero-char"
      style={{
        display: "inline-block",
        background: "linear-gradient(180deg, #ffffff 0%, #b0b0b0 50%, #666666 100%)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        backgroundClip: "text",
        willChange: "transform, opacity",
        position: "relative",
        lineHeight: 1,
      }}
    >
      {char}
    </span>
  );
}

export default function Hero({ isLoaded }: HeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const firstNameRef = useRef<HTMLDivElement>(null);
  const lastNameRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const lineLeftRef = useRef<HTMLDivElement>(null);
  const lineRightRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLParagraphElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isLoaded) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        glowRef.current,
        { opacity: 0, scale: 0.5 },
        { opacity: 1, scale: 1, duration: 2, ease: "power2.out", delay: 0.1 }
      );

      const firstChars = firstNameRef.current?.querySelectorAll(".hero-char");
      if (firstChars) {
        gsap.fromTo(
          firstChars,
          { opacity: 0, y: 80, scale: 0.6, rotationX: -60, filter: "blur(12px)" },
          { opacity: 1, y: 0, scale: 1, rotationX: 0, filter: "blur(0px)", duration: 1.4, ease: "power4.out", stagger: 0.06, delay: 0.2 }
        );
      }

      const lastChars = lastNameRef.current?.querySelectorAll(".hero-char");
      if (lastChars) {
        gsap.fromTo(
          lastChars,
          { opacity: 0, y: 60, scale: 0.6, filter: "blur(12px)" },
          { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 1.4, ease: "power4.out", stagger: 0.06, delay: 0.65 }
        );
      }

      gsap.fromTo(lineLeftRef.current, { scaleX: 0, transformOrigin: "right center" }, { scaleX: 1, duration: 1, ease: "power3.inOut", delay: 0.8 });
      gsap.fromTo(lineRightRef.current, { scaleX: 0, transformOrigin: "left center" }, { scaleX: 1, duration: 1, ease: "power3.inOut", delay: 0.8 });

      gsap.fromTo(badgeRef.current, { opacity: 0, scale: 0.8, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.8, ease: "back.out(1.5)", delay: 0.6 });

      gsap.fromTo(
        roleRef.current,
        { opacity: 0, y: 30, filter: "blur(8px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 1, ease: "power3.out", delay: 1.0 }
      );

      const subtitleWords = subtitleRef.current?.querySelectorAll(".hero-word");
      if (subtitleWords) {
        gsap.fromTo(
          subtitleWords,
          { opacity: 0, y: 20, filter: "blur(8px)" },
          { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.7, ease: "power3.out", stagger: 0.06, delay: 1.3 }
        );
      }

      gsap.fromTo(scrollIndicatorRef.current, { opacity: 0 }, { opacity: 1, duration: 1, delay: 2.2 });

      gsap.to([firstNameRef.current, lastNameRef.current], {
        scrollTrigger: { trigger: containerRef.current, start: "top top", end: "80% top", scrub: 0.6 },
        scale: 1.3, opacity: 0, y: -80, filter: "blur(15px)", ease: "none",
      });

      gsap.to(
        [roleRef.current, subtitleRef.current, lineLeftRef.current, lineRightRef.current, badgeRef.current, glowRef.current],
        {
          scrollTrigger: { trigger: containerRef.current, start: "top top", end: "50% top", scrub: 0.6 },
          opacity: 0, y: -40, ease: "none",
        }
      );

      gsap.to(scrollIndicatorRef.current, {
        scrollTrigger: { trigger: containerRef.current, start: "top top", end: "25% top", scrub: true },
        opacity: 0, ease: "none",
      });
    }, containerRef);

    return () => ctx.revert();
  }, [isLoaded]);

  const firstName = "SANJAI";
  const lastName = "R";

  const renderChars = (text: string) =>
    text.split("").map((char, i) => (
      <AnimatedChar key={`${char}-${i}`} char={char} index={i} isSpace={char === " "} />
    ));

  const subtitleText = "Designing Intuitive Interfaces. Engineering Intelligent Systems.";
  const subtitleWords = subtitleText.split(" ").map((word, i) => (
    <span key={i} className="hero-word inline-block mr-[0.3em]">{word}</span>
  ));

  return (
    <section
      ref={containerRef}
      className="relative z-10 min-h-screen flex flex-col items-center justify-center text-center px-4 sm:px-8 overflow-hidden"
      style={{ perspective: "1200px" }}
    >
      <div
        ref={glowRef}
        className="absolute pointer-events-none"
        style={{
          width: "min(800px, 90vw)", height: "min(600px, 70vh)", borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(0,212,255,0.06) 0%, rgba(168,85,247,0.04) 40%, transparent 70%)",
          filter: "blur(60px)", opacity: 0,
        }}
      />

      <div
        ref={badgeRef}
        className="mb-6 sm:mb-8 flex items-center gap-2 px-4 py-1.5 rounded-full opacity-0"
        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}
      >
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: "#00d4ff", boxShadow: "0 0 8px rgba(0,212,255,0.6)", animation: "pulse-dot 2s ease-in-out infinite" }}
        />
        <span
          className="text-[10px] sm:text-xs tracking-[0.2em] uppercase font-medium"
          style={{ color: "rgba(255,255,255,0.5)", fontFamily: "'Space Grotesk', sans-serif" }}
        >
          Available for opportunities
        </span>
      </div>

      <div
        ref={firstNameRef}
        className="relative flex items-center justify-center gap-0"
        style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(4rem, 16vw, 14rem)", fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 0.9 }}
      >
        {renderChars(firstName)}
      </div>

      <div className="flex items-center justify-center gap-4 sm:gap-6 md:gap-8 w-full max-w-4xl my-2 sm:my-3">
        <div ref={lineLeftRef} className="flex-1 h-[1px]" style={{ background: "linear-gradient(90deg, transparent, rgba(0,212,255,0.4))" }} />
        <div
          ref={lastNameRef}
          className="relative flex items-center justify-center"
          style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "clamp(4rem, 16vw, 14rem)", fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 0.9 }}
        >
          {renderChars(lastName)}
        </div>
        <div ref={lineRightRef} className="flex-1 h-[1px]" style={{ background: "linear-gradient(90deg, rgba(168,85,247,0.4), transparent)" }} />
      </div>

      <p
        ref={roleRef}
        className="mt-6 sm:mt-8 text-xs sm:text-sm tracking-[0.25em] sm:tracking-[0.35em] uppercase opacity-0"
        style={{
          fontFamily: "'Space Grotesk', sans-serif",
          background: "linear-gradient(90deg, #00d4ff, #a855f7)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
        }}
      >
        UI/UX Professional &amp; AI/Data Engineering Specialist
      </p>

      <p
        ref={subtitleRef}
        className="mt-5 sm:mt-6 text-sm sm:text-lg md:text-xl max-w-2xl leading-relaxed"
        style={{ fontFamily: "'Inter', sans-serif", fontWeight: 300, color: "rgba(255, 255, 255, 0.4)" }}
      >
        {subtitleWords}
      </p>

      <div
        ref={scrollIndicatorRef}
        className="absolute bottom-8 sm:bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 opacity-0"
      >
        <span className="text-[10px] sm:text-xs tracking-[0.25em] uppercase" style={{ fontFamily: "'Space Grotesk', sans-serif", color: "rgba(255,255,255,0.25)" }}>
          Scroll to explore
        </span>
        <div className="w-[1px] h-10 sm:h-12 relative overflow-hidden">
          <div className="w-full h-full absolute" style={{ background: "linear-gradient(180deg, rgba(0,212,255,0.5), transparent)", animation: "scrollBounce 2s ease-in-out infinite" }} />
        </div>
      </div>

      <style>{`
        @keyframes scrollBounce { 0%, 100% { transform: translateY(-100%); } 50% { transform: translateY(100%); } }
        @keyframes pulse-dot { 0%, 100% { opacity: 1; box-shadow: 0 0 8px rgba(0,212,255,0.6); } 50% { opacity: 0.5; box-shadow: 0 0 16px rgba(0,212,255,0.3); } }
      `}</style>
    </section>
  );
}
