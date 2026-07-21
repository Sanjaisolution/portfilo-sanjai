import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface TimelineItem {
  title: string;
  company: string;
  period: string;
  description: string[];
  color: string;
}

const experienceData: TimelineItem[] = [
  {
    title: "UI/UX Design Intern",
    company: "Ulgebra",
    period: "2024",
    description: [
      "Wireframing & prototyping for enterprise messaging software",
      "Translating complex business rules into sleek, intuitive layouts",
      "Collaborating with cross-functional engineering teams",
      "Conducting user research and usability testing",
    ],
    color: "#00d4ff",
  },
  {
    title: "1st Place Winner",
    company: "Saveetha Engineering College",
    period: "2024",
    description: [
      "Technical code competition — 1st Place",
      "Demonstrated algorithmic problem-solving excellence",
      "Competed against top engineering students",
    ],
    color: "#a855f7",
  },
];

interface Skill {
  name: string;
  category: string;
  icon: string;
  color: string;
}

const skillsData: Skill[] = [
  { name: "Java", category: "Languages", icon: "☕", color: "#f89820" },
  { name: "Python", category: "Languages", icon: "🐍", color: "#3776ab" },
  { name: "JavaScript", category: "Languages", icon: "⚡", color: "#f7df1e" },
  { name: "C", category: "Languages", icon: "⚙️", color: "#a8b9cc" },
  { name: "HTML/CSS", category: "Frontend", icon: "🎨", color: "#e44d26" },
  { name: "MySQL", category: "Database", icon: "🗄️", color: "#4479a1" },
  { name: "Git", category: "Tools", icon: "🔀", color: "#f05032" },
  { name: "Data Structures", category: "CS Core", icon: "🌳", color: "#00d4ff" },
  { name: "Machine Learning", category: "AI/ML", icon: "🧠", color: "#a855f7" },
  { name: "Predictive Analytics", category: "AI/ML", icon: "📊", color: "#ec4899" },
  { name: "JDBC", category: "Backend", icon: "🔌", color: "#007396" },
  { name: "UI/UX Design", category: "Design", icon: "✨", color: "#00d4ff" },
];

function SkillCard({ skill, index }: { skill: Skill; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const maxTilt = 15;
    const tiltX = ((y - centerY) / centerY) * -maxTilt;
    const tiltY = ((x - centerX) / centerX) * maxTilt;
    cardRef.current.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.02)`;
    cardRef.current.style.setProperty("--glow-x", `${x}px`);
    cardRef.current.style.setProperty("--glow-y", `${y}px`);
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = "perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)";
  };

  return (
    <div
      ref={cardRef}
      className="skill-card relative overflow-hidden rounded-2xl p-5 cursor-pointer"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        background: "rgba(255, 255, 255, 0.03)",
        border: "1px solid rgba(255, 255, 255, 0.06)",
        backdropFilter: "blur(20px)",
        transition: "transform 0.15s ease-out, box-shadow 0.3s ease",
        transitionProperty: "box-shadow",
        willChange: "transform",
      }}
      data-index={index}
    >
      <div
        className="absolute inset-0 opacity-0 transition-opacity duration-300 pointer-events-none"
        style={{ background: `radial-gradient(300px circle at var(--glow-x, 50%) var(--glow-y, 50%), ${skill.color}15, transparent 60%)` }}
      />
      <style>{`.skill-card:hover > div:first-child { opacity: 1 !important; } .skill-card:hover { box-shadow: 0 0 30px ${skill.color}15, 0 8px 32px rgba(0,0,0,0.3); }`}</style>
      <div className="relative z-10">
        <div className="text-3xl mb-3">{skill.icon}</div>
        <h4 className="text-base font-semibold mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#ffffff" }}>{skill.name}</h4>
        <span className="text-xs tracking-wider uppercase" style={{ color: skill.color, fontFamily: "'Space Grotesk', sans-serif" }}>{skill.category}</span>
      </div>
    </div>
  );
}

export default function Experience() {
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const skillsRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const skillsHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(headingRef.current, { opacity: 0, y: 60, filter: "blur(10px)" }, {
        opacity: 1, y: 0, filter: "blur(0px)", duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: headingRef.current, start: "top 85%", toggleActions: "play none none none" },
      });

      const timelineItems = timelineRef.current?.querySelectorAll(".timeline-item");
      if (timelineItems) {
        timelineItems.forEach((item, i) => {
          gsap.fromTo(item, { opacity: 0, x: i % 2 === 0 ? -60 : 60, filter: "blur(5px)" }, {
            opacity: 1, x: 0, filter: "blur(0px)", duration: 0.8, ease: "power3.out",
            scrollTrigger: { trigger: item, start: "top 80%", toggleActions: "play none none none" },
          });
          const node = item.querySelector(".timeline-node");
          if (node) {
            gsap.fromTo(node, { scale: 0, opacity: 0 }, {
              scale: 1, opacity: 1, duration: 0.5, ease: "back.out(2)",
              scrollTrigger: { trigger: item, start: "top 75%", toggleActions: "play none none none" },
            });
          }
        });
      }

      gsap.fromTo(skillsHeadingRef.current, { opacity: 0, y: 60, filter: "blur(10px)" }, {
        opacity: 1, y: 0, filter: "blur(0px)", duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: skillsHeadingRef.current, start: "top 85%", toggleActions: "play none none none" },
      });

      const skillCards = skillsRef.current?.querySelectorAll(".skill-card");
      if (skillCards) {
        gsap.fromTo(skillCards, { opacity: 0, y: 40, scale: 0.9 }, {
          opacity: 1, y: 0, scale: 1, duration: 0.6, ease: "power3.out", stagger: 0.06,
          scrollTrigger: { trigger: skillsRef.current, start: "top 80%", toggleActions: "play none none none" },
        });
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative z-10 section-padding max-w-7xl mx-auto">
      <div className="mb-32">
        <h2 ref={headingRef} className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 tracking-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          <span className="gradient-text">Experience</span>
        </h2>
        <p className="text-base sm:text-lg mb-16 max-w-xl" style={{ color: "rgba(255,255,255,0.4)", fontFamily: "'Inter', sans-serif" }}>
          Bridging the gap between beautiful, user-centered UI/UX design and powerful backend engineering.
        </p>

        <div ref={timelineRef} className="relative">
          <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-[1px]" style={{ background: "linear-gradient(180deg, transparent, rgba(0,212,255,0.3), rgba(168,85,247,0.3), transparent)" }} />
          {experienceData.map((item, index) => (
            <div key={index} className={`timeline-item relative flex items-start mb-16 ${index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"}`}>
              <div className="timeline-node absolute left-6 md:left-1/2 -translate-x-1/2 w-4 h-4 rounded-full z-10 mt-2" style={{ background: item.color, boxShadow: `0 0 20px ${item.color}80, 0 0 60px ${item.color}40, 0 0 100px ${item.color}20` }} />
              <div className={`ml-16 md:ml-0 md:w-[calc(50%-3rem)] ${index % 2 === 0 ? "md:pr-12" : "md:pl-12"}`}>
                <div className="glass-card p-6 sm:p-8">
                  <span className="text-xs font-medium tracking-[0.2em] uppercase mb-2 block" style={{ color: item.color, fontFamily: "'Space Grotesk', sans-serif" }}>{item.period}</span>
                  <h3 className="text-xl sm:text-2xl font-bold mb-1 text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{item.title}</h3>
                  <p className="text-sm mb-4" style={{ color: "rgba(255,255,255,0.5)", fontFamily: "'Inter', sans-serif" }}>{item.company}</p>
                  <ul className="space-y-2">
                    {item.description.map((desc, j) => (
                      <li key={j} className="text-sm flex items-start gap-3" style={{ color: "rgba(255,255,255,0.6)", fontFamily: "'Inter', sans-serif" }}>
                        <span className="w-1 h-1 rounded-full mt-2 flex-shrink-0" style={{ background: item.color }} />
                        {desc}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 ref={skillsHeadingRef} className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 tracking-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          <span className="gradient-text">Technical Arsenal</span>
        </h2>
        <p className="text-base sm:text-lg mb-12 max-w-xl" style={{ color: "rgba(255,255,255,0.4)", fontFamily: "'Inter', sans-serif" }}>
          A full-spectrum toolkit spanning languages, frameworks, AI/ML, and design.
        </p>
        <div ref={skillsRef} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {skillsData.map((skill, index) => (
            <SkillCard key={skill.name} skill={skill} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
