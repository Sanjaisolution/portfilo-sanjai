import { useEffect, useRef } from "react";
import gsap from "gsap";

interface PreloaderProps {
  onComplete: () => void;
}

export default function Preloader({ onComplete }: PreloaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const percentVal = useRef(0);

  useEffect(() => {
    const counter = { value: 0 };

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.to(containerRef.current, {
          scale: 1.5,
          opacity: 0,
          filter: "blur(20px)",
          duration: 0.8,
          ease: "power4.inOut",
          onComplete: () => {
            onComplete();
          },
        });
      },
    });

    tl.to(counter, {
      value: 100,
      duration: 2.2,
      ease: "power2.inOut",
      onUpdate: () => {
        const val = Math.round(counter.value);
        percentVal.current = val;
        if (percentRef.current) {
          percentRef.current.textContent = `${val}`;
        }
        if (barRef.current) {
          barRef.current.style.width = `${val}%`;
        }
      },
    });

    gsap.to(textRef.current, {
      opacity: 0.5,
      duration: 0.8,
      yoyo: true,
      repeat: -1,
      ease: "sine.inOut",
    });

    return () => {
      tl.kill();
    };
  }, [onComplete]);

  return (
    <div
      ref={containerRef}
      className="preloader"
      style={{ willChange: "transform, opacity, filter" }}
    >
      <div ref={textRef}>
        <span className="preloader-text">SR</span>
      </div>

      <div
        className="mt-8 flex items-baseline gap-1"
        style={{ fontFamily: "'Space Grotesk', sans-serif" }}
      >
        <span
          ref={percentRef}
          className="text-5xl sm:text-6xl font-light tabular-nums"
          style={{ color: "rgba(255, 255, 255, 0.15)" }}
        >
          0
        </span>
        <span
          className="text-lg"
          style={{ color: "rgba(255, 255, 255, 0.08)" }}
        >
          %
        </span>
      </div>

      <div className="preloader-bar-bg">
        <div ref={barRef} className="preloader-bar" />
      </div>
    </div>
  );
}
