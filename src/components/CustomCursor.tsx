import { useEffect, useRef, useCallback } from "react";

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0 });
  const target = useRef({ x: 0, y: 0 });
  const isHovering = useRef(false);
  const rafId = useRef<number>(0);

  const animate = useCallback(() => {
    pos.current.x += (target.current.x - pos.current.x) * 0.12;
    pos.current.y += (target.current.y - pos.current.y) * 0.12;

    if (dotRef.current) {
      dotRef.current.style.transform = `translate(${target.current.x}px, ${target.current.y}px)`;
    }

    if (ringRef.current) {
      const scale = isHovering.current ? 2.5 : 1;
      const opacity = isHovering.current ? 0.6 : 0.3;

      ringRef.current.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px) scale(${scale})`;
      ringRef.current.style.opacity = String(opacity);
    }

    rafId.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    const isMobile = window.matchMedia("(max-width: 768px)").matches || "ontouchstart" in window;
    if (isMobile) return;

    const handleMouseMove = (e: MouseEvent) => {
      target.current.x = e.clientX;
      target.current.y = e.clientY;
    };

    const handleMouseOver = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      if (
        el.tagName === "A" ||
        el.tagName === "BUTTON" ||
        el.closest("a") ||
        el.closest("button") ||
        el.closest("[data-cursor-hover]") ||
        el.classList.contains("skill-card") ||
        el.classList.contains("magnetic-btn") ||
        el.style.cursor === "pointer" ||
        window.getComputedStyle(el).cursor === "pointer"
      ) {
        isHovering.current = true;
      }
    };

    const handleMouseOut = () => {
      isHovering.current = false;
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseover", handleMouseOver);
    document.addEventListener("mouseout", handleMouseOut);

    rafId.current = requestAnimationFrame(animate);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mouseout", handleMouseOut);
      cancelAnimationFrame(rafId.current);
    };
  }, [animate]);

  const isMobile = typeof window !== "undefined" && (window.matchMedia("(max-width: 768px)").matches || "ontouchstart" in window);
  if (isMobile) return null;

  return (
    <>
      <div
        ref={dotRef}
        className="fixed top-0 left-0 pointer-events-none z-[10000] -translate-x-1/2 -translate-y-1/2"
        style={{
          width: "6px",
          height: "6px",
          borderRadius: "50%",
          background: "#00d4ff",
          boxShadow: "0 0 10px rgba(0, 212, 255, 0.5)",
          willChange: "transform",
        }}
      />
      <div
        ref={ringRef}
        className="fixed top-0 left-0 pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2"
        style={{
          width: "36px",
          height: "36px",
          borderRadius: "50%",
          border: "1px solid rgba(0, 212, 255, 0.3)",
          opacity: 0.3,
          willChange: "transform, opacity",
          transition: "width 0.3s, height 0.3s, opacity 0.3s",
        }}
      />
    </>
  );
}
