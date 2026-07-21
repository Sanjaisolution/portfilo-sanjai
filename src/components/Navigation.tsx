import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export default function Navigation() {
  const navRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const lastScroll = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScroll = window.scrollY;
      const threshold = window.innerHeight * 0.3;

      if (currentScroll > threshold) {
        setVisible(true);
      } else {
        setVisible(false);
      }

      lastScroll.current = currentScroll;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!navRef.current) return;
    gsap.to(navRef.current, {
      y: visible ? 0 : -100,
      opacity: visible ? 1 : 0,
      duration: 0.5,
      ease: "power3.out",
    });
  }, [visible]);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <nav
      ref={navRef}
      className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 rounded-full flex items-center gap-6 sm:gap-8"
      style={{
        background: "rgba(10, 10, 10, 0.7)",
        border: "1px solid rgba(255, 255, 255, 0.06)",
        backdropFilter: "blur(30px)",
        WebkitBackdropFilter: "blur(30px)",
        opacity: 0,
        transform: "translateY(-100px)",
      }}
    >
      <span
        className="text-sm font-bold gradient-text cursor-pointer"
        style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        SR
      </span>

      {[
        { label: "Work", id: "projects" },
        { label: "Experience", id: "experience" },
        { label: "LeetCode", id: "leetcode" },
        { label: "Contact", id: "contact" },
      ].map((item) => (
        <button
          key={item.id}
          onClick={() => scrollTo(item.id)}
          className="text-xs tracking-[0.15em] uppercase cursor-pointer transition-colors duration-300 hover:text-white bg-transparent border-none"
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            color: "rgba(255, 255, 255, 0.4)",
          }}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}
