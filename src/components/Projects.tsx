import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import RepositoryGrid from "./RepositoryGrid";

gsap.registerPlugin(ScrollTrigger);

function TailMateCard() {
  const cardRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current || !glowRef.current || !innerRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const normalizedX = (x / rect.width) * 2 - 1;
    const normalizedY = (y / rect.height) * 2 - 1;
    const maxAngle = 12;
    const rotateX = -normalizedY * maxAngle;
    const rotateY = normalizedX * maxAngle;
    cardRef.current.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    glowRef.current.style.opacity = "1";
    glowRef.current.style.background = `radial-gradient(600px circle at ${x}px ${y}px, rgba(0, 212, 255, 0.12), rgba(168, 85, 247, 0.06) 40%, transparent 70%)`;
    innerRef.current.style.transform = `translateX(${normalizedX * 8}px) translateY(${normalizedY * 8}px)`;
  };

  const handleMouseLeave = () => {
    if (!cardRef.current || !glowRef.current || !innerRef.current) return;
    cardRef.current.style.transform = "perspective(1200px) rotateX(0) rotateY(0) scale3d(1,1,1)";
    glowRef.current.style.opacity = "0";
    innerRef.current.style.transform = "translateX(0) translateY(0)";
  };

  const techStack = ["Java", "JDBC", "HTML/CSS", "JavaScript", "MySQL", "Real-time Preview"];

  return (
    <div ref={cardRef} className="relative rounded-3xl overflow-hidden cursor-pointer"
      onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave}
      style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid rgba(255, 255, 255, 0.06)", transition: "transform 0.15s ease-out", willChange: "transform" }}>
      <div className="absolute inset-0 rounded-3xl pointer-events-none" style={{ background: "linear-gradient(135deg, rgba(0,212,255,0.1), transparent 40%, transparent 60%, rgba(168,85,247,0.1))" }} />
      <div ref={glowRef} className="absolute inset-0 rounded-3xl pointer-events-none transition-opacity duration-300" style={{ opacity: 0 }} />
      <div ref={innerRef} className="relative z-10 p-8 sm:p-10 md:p-14 transition-transform duration-150">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-2 h-2 rounded-full" style={{ background: "#00d4ff", boxShadow: "0 0 10px rgba(0,212,255,0.5)" }} />
          <span className="text-xs tracking-[0.25em] uppercase font-medium" style={{ color: "#00d4ff", fontFamily: "'Space Grotesk', sans-serif" }}>Featured Project</span>
        </div>
        <h3 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6 tracking-tight text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          Tail<span className="gradient-text">Mate</span>
        </h3>
        <p className="text-base sm:text-lg md:text-xl max-w-2xl mb-4 leading-relaxed" style={{ color: "rgba(255, 255, 255, 0.6)", fontFamily: "'Inter', sans-serif", fontWeight: 300 }}>
          An innovative, customizable e-commerce clothing platform allowing users to dynamically customize fabric, color, patterns, and fit with{" "}
          <span style={{ color: "#00d4ff" }}>real-time design previews</span>.
        </p>
        <p className="text-sm sm:text-base max-w-xl mb-8 leading-relaxed italic" style={{ color: "rgba(255, 255, 255, 0.4)", fontFamily: "'Inter', sans-serif", fontWeight: 300 }}>
          "Bridging traditional e-commerce and personalized fashion with real-time dynamic previews."
        </p>
        <div className="relative rounded-2xl overflow-hidden mb-8" style={{ background: "rgba(0, 0, 0, 0.4)", border: "1px solid rgba(255, 255, 255, 0.06)", height: "280px" }}>
          <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#ff5f57" }} />
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#febc2e" }} />
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#28c840" }} />
            <div className="flex-1 h-6 rounded-md ml-4 max-w-xs" style={{ background: "rgba(255,255,255,0.05)" }} />
          </div>
          <div className="p-6 flex gap-6 h-full">
            <div className="hidden sm:flex flex-col gap-3 w-32 flex-shrink-0">
              <div className="h-3 rounded" style={{ background: "rgba(0,212,255,0.2)", width: "80%" }} />
              <div className="h-3 rounded" style={{ background: "rgba(255,255,255,0.08)", width: "60%" }} />
              <div className="h-3 rounded" style={{ background: "rgba(255,255,255,0.08)", width: "70%" }} />
              <div className="h-3 rounded" style={{ background: "rgba(255,255,255,0.08)", width: "50%" }} />
              <div className="mt-4 space-y-2">
                <div className="text-xs" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "'Space Grotesk'" }}>Colors</div>
                <div className="flex gap-1.5">
                  {["#ff6b6b", "#4ecdc4", "#45b7d1", "#96c93d", "#f9ca24"].map((c) => (
                    <div key={c} className="w-4 h-4 rounded-full" style={{ background: c }} />
                  ))}
                </div>
              </div>
              <div className="mt-2 space-y-2">
                <div className="text-xs" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "'Space Grotesk'" }}>Pattern</div>
                <div className="grid grid-cols-3 gap-1">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="w-5 h-5 rounded" style={{ background: i === 0 ? "rgba(0,212,255,0.3)" : "rgba(255,255,255,0.06)", border: i === 0 ? "1px solid rgba(0,212,255,0.5)" : "1px solid transparent" }} />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex-1 flex items-center justify-center relative">
              <div className="w-32 h-40 sm:w-40 sm:h-48 rounded-xl" style={{ background: "linear-gradient(135deg, rgba(0,212,255,0.15), rgba(168,85,247,0.15))", border: "1px solid rgba(0,212,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span className="text-4xl sm:text-5xl">👕</span>
              </div>
              <div className="absolute bottom-2 right-2 px-3 py-1 rounded-full text-[10px] tracking-wider uppercase" style={{ background: "rgba(0,212,255,0.1)", border: "1px solid rgba(0,212,255,0.2)", color: "#00d4ff", fontFamily: "'Space Grotesk'" }}>Live Preview</div>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 sm:gap-3">
          {techStack.map((tech) => (
            <span key={tech} className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs font-medium tracking-wider" style={{ background: "rgba(255, 255, 255, 0.04)", border: "1px solid rgba(255, 255, 255, 0.08)", color: "rgba(255, 255, 255, 0.6)", fontFamily: "'Space Grotesk', sans-serif" }}>{tech}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function PhilosophyCard() {
  return (
    <div className="glass-card p-8 sm:p-10 md:p-12">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-lg" style={{ background: "rgba(168, 85, 247, 0.15)", border: "1px solid rgba(168, 85, 247, 0.2)" }}>💡</div>
        <span className="text-xs tracking-[0.25em] uppercase font-medium" style={{ color: "#a855f7", fontFamily: "'Space Grotesk', sans-serif" }}>Core Philosophy</span>
      </div>
      <blockquote className="text-xl sm:text-2xl md:text-3xl font-light leading-relaxed" style={{ color: "rgba(255, 255, 255, 0.7)", fontFamily: "'Inter', sans-serif" }}>
        "Bridging the gap between{" "}<span className="gradient-text font-medium">beautiful, user-centered UI/UX design</span>{" "}and{" "}<span className="gradient-text font-medium">powerful backend engineering</span>."
      </blockquote>
    </div>
  );
}

export default function Projects() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const philosophyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(headingRef.current, { opacity: 0, y: 60, filter: "blur(10px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 1, ease: "power3.out", scrollTrigger: { trigger: headingRef.current, start: "top 85%", toggleActions: "play none none none" } });
      gsap.fromTo(cardRef.current, { opacity: 0, y: 80, scale: 0.95, filter: "blur(10px)" }, { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: cardRef.current, start: "top 80%", toggleActions: "play none none none" } });
      gsap.fromTo(philosophyRef.current, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: philosophyRef.current, start: "top 85%", toggleActions: "play none none none" } });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative z-10 section-padding max-w-7xl mx-auto">
      <h2 ref={headingRef} className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 tracking-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        <span className="gradient-text">Featured Work</span>
      </h2>
      <p className="text-base sm:text-lg mb-12 max-w-xl" style={{ color: "rgba(255,255,255,0.4)", fontFamily: "'Inter', sans-serif" }}>Signature projects that define my craft and vision.</p>
      <div ref={cardRef} className="mb-12"><TailMateCard /></div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        {[
          { value: "1st", label: "Place Winner", sub: "Code Competition" },
          { value: "10+", label: "Technologies", sub: "Full Stack" },
          { value: "UI/UX", label: "Specialist", sub: "Design-First" },
          { value: "AI/ML", label: "Engineering", sub: "Data-Driven" },
        ].map((stat, i) => (
          <div key={i} className="glass-card p-6 text-center">
            <div className="text-2xl sm:text-3xl font-bold mb-1 gradient-text" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{stat.value}</div>
            <div className="text-sm font-medium text-white mb-0.5" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{stat.label}</div>
            <div className="text-xs" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "'Inter', sans-serif" }}>{stat.sub}</div>
          </div>
        ))}
      </div>
      <div ref={philosophyRef}><PhilosophyCard /></div>
      <RepositoryGrid />
    </section>
  );
}
