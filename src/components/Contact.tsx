import { useEffect, useRef, useState, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function ContactCard({
  icon,
  label,
  value,
  href,
  color,
  delay,
  actionLabel,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href: string;
  color: string;
  delay: number;
  actionLabel: string;
}) {
  const cardRef = useRef<HTMLAnchorElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const tiltX = ((y - centerY) / centerY) * -8;
    const tiltY = ((x - centerX) / centerX) * 8;
    cardRef.current.style.transform = `perspective(600px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.02)`;
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = "perspective(600px) rotateX(0) rotateY(0) scale(1)";
  };

  useEffect(() => {
    if (!cardRef.current) return;
    gsap.fromTo(cardRef.current,
      { opacity: 0, y: 40, scale: 0.95, filter: "blur(8px)" },
      { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.7, ease: "power3.out", delay }
    );
  }, [delay]);

  return (
    <a
      ref={cardRef}
      href={href}
      className="group relative block rounded-2xl p-6 sm:p-8 cursor-pointer overflow-hidden no-underline"
      style={{
        background: "rgba(255, 255, 255, 0.03)", border: "1px solid rgba(255, 255, 255, 0.06)",
        backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
        transition: "transform 0.15s ease-out, box-shadow 0.4s ease, border-color 0.4s ease",
        willChange: "transform", textDecoration: "none",
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" style={{ background: `radial-gradient(300px circle at 50% 50%, ${color}12, transparent 70%)` }} />
      <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" style={{ boxShadow: `0 0 30px ${color}15, inset 0 0 30px ${color}05` }} />
      <div className="relative z-10 flex items-center gap-4 sm:gap-5">
        <div className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center text-xl sm:text-2xl transition-all duration-400" style={{ background: `${color}10`, border: `1px solid ${color}20`, boxShadow: `0 0 20px ${color}08` }}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[11px] sm:text-xs tracking-[0.2em] uppercase mb-1 font-medium" style={{ color: color, fontFamily: "'Space Grotesk', sans-serif" }}>{label}</p>
          <p className="text-base sm:text-lg md:text-xl font-medium text-white truncate" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{value}</p>
        </div>
        <div className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0" style={{ background: `${color}12`, border: `1px solid ${color}25` }}>
          <span className="text-[10px] sm:text-xs font-medium tracking-wider uppercase" style={{ color: color, fontFamily: "'Space Grotesk', sans-serif" }}>{actionLabel}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-300 group-hover:translate-x-0.5">
            <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
          </svg>
        </div>
      </div>
    </a>
  );
}

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelInnerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(headingRef.current, { opacity: 0, y: 80, filter: "blur(10px)" }, {
        opacity: 1, y: 0, filter: "blur(0px)", duration: 1.2, ease: "power3.out",
        scrollTrigger: { trigger: headingRef.current, start: "top 85%", toggleActions: "play none none none" },
      });
      gsap.fromTo(contentRef.current, { opacity: 0, y: 40 }, {
        opacity: 1, y: 0, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: contentRef.current, start: "top 85%", toggleActions: "play none none none" },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!panelRef.current || !panelInnerRef.current) return;
    if (isOpen) {
      gsap.set(panelRef.current, { display: "block" });
      gsap.fromTo(panelRef.current, { height: 0, opacity: 0 }, { height: "auto", opacity: 1, duration: 0.6, ease: "power3.out" });
    } else {
      gsap.to(panelRef.current, {
        height: 0, opacity: 0, duration: 0.4, ease: "power3.in",
        onComplete: () => { if (panelRef.current) gsap.set(panelRef.current, { display: "none" }); },
      });
    }
  }, [isOpen]);

  const handleToggle = useCallback(() => { setIsOpen((prev) => !prev); }, []);

  return (
    <section ref={sectionRef} className="relative z-10 section-padding max-w-7xl mx-auto">
      <div className="text-center mb-20">
        <h2 ref={headingRef} className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-8" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          <span style={{ color: "rgba(255,255,255,0.9)" }}>Let's build</span><br />
          <span className="gradient-text">something extraordinary</span>
        </h2>
        <div ref={contentRef}>
          <p className="text-base sm:text-lg max-w-lg mx-auto mb-10" style={{ color: "rgba(255,255,255,0.4)", fontFamily: "'Inter', sans-serif" }}>
            Available for UI/UX design projects, AI/ML collaborations, and innovative engineering challenges.
          </p>
          <button className="magnetic-btn" onClick={handleToggle}>
            <span className="flex items-center gap-2">
              {isOpen ? (
                <><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>Close</>
              ) : (
                <><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>Get in Touch</>
              )}
            </span>
          </button>
          <div ref={panelRef} className="overflow-hidden" style={{ height: 0, opacity: 0, display: "none" }}>
            <div ref={panelInnerRef} className="pt-10 sm:pt-12 pb-2 max-w-2xl mx-auto">
              <div className="flex items-center justify-center gap-3 mb-6 sm:mb-8">
                <div className="flex-1 h-[1px] max-w-[60px]" style={{ background: "linear-gradient(90deg, transparent, rgba(0,212,255,0.3))" }} />
                <span className="text-[10px] sm:text-xs tracking-[0.3em] uppercase font-medium" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "'Space Grotesk', sans-serif" }}>Reach out directly</span>
                <div className="flex-1 h-[1px] max-w-[60px]" style={{ background: "linear-gradient(90deg, rgba(168,85,247,0.3), transparent)" }} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {isOpen && (
                  <ContactCard
                    icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#00d4ff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>}
                    label="Phone" value="+91 89251 53636" href="tel:+918925153636" color="#00d4ff" delay={0.15} actionLabel="Call"
                  />
                )}
                {isOpen && (
                  <ContactCard
                    icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>}
                    label="Email" value="sanjaisolution@gmail.com" href="mailto:sanjaisolution@gmail.com" color="#a855f7" delay={0.3} actionLabel="Mail"
                  />
                )}
              </div>
              <p className="mt-5 text-[11px] sm:text-xs text-center" style={{ color: "rgba(255,255,255,0.2)", fontFamily: "'Inter', sans-serif" }}>
                Tap a card to call or send an email directly
              </p>
            </div>
          </div>
        </div>
      </div>

      <footer className="pt-10" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold gradient-text" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>SR</span>
            <span className="text-xs tracking-wider" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "'Space Grotesk', sans-serif" }}>SANJAI R</span>
          </div>
          <div className="flex items-center gap-2">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
            <span className="text-xs" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "'Inter', sans-serif" }}>Chennai, Tamil Nadu, India</span>
          </div>
          <p className="text-xs" style={{ color: "rgba(255,255,255,0.2)", fontFamily: "'Inter', sans-serif" }}>
            © {new Date().getFullYear()} Sanjai R. Crafted with precision.
          </p>
        </div>
      </footer>
    </section>
  );
}
