/**
 * LeetCodeStats.tsx — Premium LeetCode Progress Dashboard
 *
 * A comprehensive, dynamically-fetched LeetCode statistics section that
 * integrates seamlessly with the existing portfolio design system.
 *
 * Sub-sections:
 * 1. Profile Header — avatar, username, link
 * 2. Total Progress — animated circular ring
 * 3. Difficulty Breakdown — Easy/Medium/Hard cards
 * 4. Coding Statistics — metrics grid
 * 5. Activity Heatmap — GitHub-style calendar
 * 6. Recent Activity — latest solved problems
 * 7. Skills & Topics — tag visualization
 * 8. Languages Used — bar chart
 */

import { useEffect, useRef, useState, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  fetchLeetCodeData,
  LEETCODE_USERNAME,
  LEETCODE_PROFILE_URL,
  type LeetCodeData,
} from "../services/leetcodeApi";

gsap.registerPlugin(ScrollTrigger);

// ============================================================
// SKELETON LOADER
// ============================================================

function Skeleton({ className = "", style = {} }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={`rounded-lg ${className}`}
      style={{
        background: "linear-gradient(90deg, rgba(255,255,255,0.03) 25%, rgba(255,255,255,0.06) 50%, rgba(255,255,255,0.03) 75%)",
        backgroundSize: "200% 100%",
        animation: "shimmer 1.5s ease-in-out infinite",
        ...style,
      }}
    />
  );
}

// ============================================================
// ANIMATED COUNTER — counts up from 0
// ============================================================

function AnimatedCounter({
  value,
  duration = 1.5,
  delay = 0,
  suffix = "",
  prefix = "",
  decimals = 0,
}: {
  value: number;
  duration?: number;
  delay?: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!ref.current || hasAnimated.current) return;

    const trigger = ScrollTrigger.create({
      trigger: ref.current,
      start: "top 90%",
      onEnter: () => {
        if (hasAnimated.current) return;
        hasAnimated.current = true;
        const counter = { val: 0 };
        gsap.to(counter, {
          val: value,
          duration,
          delay,
          ease: "power2.out",
          onUpdate: () => {
            if (ref.current) {
              ref.current.textContent = `${prefix}${counter.val.toFixed(decimals)}${suffix}`;
            }
          },
        });
      },
    });

    return () => trigger.kill();
  }, [value, duration, delay, suffix, prefix, decimals]);

  return <span ref={ref}>{prefix}0{suffix}</span>;
}

// ============================================================
// PREMIUM PROGRESS VISUALIZATION
// A multi-layered futuristic progress ring with:
// - Outer decorative tick marks ring
// - Main gradient progress arc with animated glow
// - Inner subtle secondary ring
// - Ambient radial glow behind the ring
// - Dominant centered number with refined typography
// - Polished completion percentage pill
// ============================================================

function ProgressVisualization({
  totalSolved,
  progress,
}: {
  totalSolved: number;
  progress: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mainArcRef = useRef<SVGCircleElement>(null);
  const glowArcRef = useRef<SVGCircleElement>(null);
  const innerArcRef = useRef<SVGCircleElement>(null);
  const ticksContainerRef = useRef<SVGGElement>(null);
  const ambientRef = useRef<HTMLDivElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  const size = 220;
  const mainStroke = 6;
  const mainRadius = (size - 40) / 2;
  const mainCircumference = 2 * Math.PI * mainRadius;

  const innerRadius = mainRadius - 16;
  const innerCircumference = 2 * Math.PI * innerRadius;

  // Tick marks configuration
  const tickCount = 72;
  const outerTickRadius = size / 2 - 6;

  useEffect(() => {
    if (!containerRef.current || hasAnimated.current) return;

    const mainOffset = mainCircumference - (progress / 100) * mainCircumference;
    const innerOffset = innerCircumference - (Math.min(progress * 1.1, 100) / 100) * innerCircumference;

    const trigger = ScrollTrigger.create({
      trigger: containerRef.current,
      start: "top 88%",
      onEnter: () => {
        if (hasAnimated.current) return;
        hasAnimated.current = true;

        // Animate the main progress arc
        if (mainArcRef.current) {
          gsap.fromTo(
            mainArcRef.current,
            { strokeDashoffset: mainCircumference },
            { strokeDashoffset: mainOffset, duration: 2.4, ease: "power3.out", delay: 0.4 }
          );
        }

        // Animate the glow arc with slight delay
        if (glowArcRef.current) {
          gsap.fromTo(
            glowArcRef.current,
            { strokeDashoffset: mainCircumference },
            { strokeDashoffset: mainOffset, duration: 2.4, ease: "power3.out", delay: 0.45 }
          );
        }

        // Animate inner ring
        if (innerArcRef.current) {
          gsap.fromTo(
            innerArcRef.current,
            { strokeDashoffset: innerCircumference },
            { strokeDashoffset: innerOffset, duration: 2.6, ease: "power3.out", delay: 0.6 }
          );
        }

        // Animate tick marks (staggered radial reveal)
        if (ticksContainerRef.current) {
          const ticks = ticksContainerRef.current.querySelectorAll(".progress-tick");
          gsap.fromTo(
            ticks,
            { opacity: 0, scale: 0 },
            { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)", stagger: 0.012, delay: 0.2 }
          );
        }

        // Ambient glow fade in
        if (ambientRef.current) {
          gsap.fromTo(
            ambientRef.current,
            { opacity: 0, scale: 0.6 },
            { opacity: 1, scale: 1, duration: 1.8, ease: "power2.out", delay: 0.3 }
          );
        }

        // Number count-up
        if (numberRef.current) {
          const counter = { val: 0 };
          gsap.to(counter, {
            val: totalSolved,
            duration: 2.2,
            delay: 0.5,
            ease: "power2.out",
            onUpdate: () => {
              if (numberRef.current) {
                numberRef.current.textContent = Math.round(counter.val).toString();
              }
            },
          });
        }
      },
    });

    return () => trigger.kill();
  }, [progress, totalSolved, mainCircumference, innerCircumference]);

  // Generate tick mark data
  const ticks = Array.from({ length: tickCount }, (_, i) => {
    const angle = (i / tickCount) * 360;
    const rad = (angle - 90) * (Math.PI / 180);
    const isActive = (i / tickCount) * 100 <= progress;
    const isMajor = i % 6 === 0;
    const tickLen = isMajor ? 8 : 4;
    const x1 = size / 2 + (outerTickRadius - tickLen) * Math.cos(rad);
    const y1 = size / 2 + (outerTickRadius - tickLen) * Math.sin(rad);
    const x2 = size / 2 + outerTickRadius * Math.cos(rad);
    const y2 = size / 2 + outerTickRadius * Math.sin(rad);
    return { x1, y1, x2, y2, isActive, isMajor, angle };
  });

  return (
    <div ref={containerRef} className="relative flex flex-col items-center">
      {/* Ambient background glow */}
      <div
        ref={ambientRef}
        className="absolute pointer-events-none"
        style={{
          width: "280px",
          height: "280px",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(0,212,255,0.06) 0%, rgba(0,212,255,0.02) 40%, transparent 70%)",
          opacity: 0,
        }}
      />

      {/* SVG Visualization */}
      <div className="relative">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="block"
          style={{ overflow: "visible" }}
        >
          <defs>
            {/* Main arc gradient */}
            <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00d4ff" />
              <stop offset="50%" stopColor="#0ea5e9" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
            {/* Glow filter */}
            <filter id="arcGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            {/* Subtle inner ring gradient */}
            <linearGradient id="innerGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(0,212,255,0.15)" />
              <stop offset="100%" stopColor="rgba(56,189,248,0.08)" />
            </linearGradient>
          </defs>

          {/* Outer tick marks ring */}
          <g ref={ticksContainerRef}>
            {ticks.map((tick, i) => (
              <line
                key={i}
                className="progress-tick"
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
                stroke={
                  tick.isActive
                    ? tick.isMajor
                      ? "rgba(0,212,255,0.6)"
                      : "rgba(0,212,255,0.3)"
                    : tick.isMajor
                      ? "rgba(255,255,255,0.1)"
                      : "rgba(255,255,255,0.04)"
                }
                strokeWidth={tick.isMajor ? 1.5 : 0.8}
                strokeLinecap="round"
                style={{
                  transformOrigin: `${size / 2}px ${size / 2}px`,
                  opacity: 0,
                }}
              />
            ))}
          </g>

          {/* Background track for main arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={mainRadius}
            fill="none"
            stroke="rgba(255,255,255,0.04)"
            strokeWidth={mainStroke}
            className="-rotate-90"
            style={{ transformOrigin: "center" }}
          />

          {/* Glow layer (behind main arc) */}
          <circle
            ref={glowArcRef}
            cx={size / 2}
            cy={size / 2}
            r={mainRadius}
            fill="none"
            stroke="rgba(0,212,255,0.15)"
            strokeWidth={mainStroke + 8}
            strokeLinecap="round"
            strokeDasharray={mainCircumference}
            strokeDashoffset={mainCircumference}
            className="-rotate-90"
            style={{
              transformOrigin: "center",
              filter: "blur(6px)",
            }}
          />

          {/* Main progress arc */}
          <circle
            ref={mainArcRef}
            cx={size / 2}
            cy={size / 2}
            r={mainRadius}
            fill="none"
            stroke="url(#progressGradient)"
            strokeWidth={mainStroke}
            strokeLinecap="round"
            strokeDasharray={mainCircumference}
            strokeDashoffset={mainCircumference}
            className="-rotate-90"
            style={{ transformOrigin: "center" }}
          />

          {/* Inner subtle track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={innerRadius}
            fill="none"
            stroke="rgba(255,255,255,0.025)"
            strokeWidth={1.5}
            className="-rotate-90"
            style={{ transformOrigin: "center" }}
          />

          {/* Inner subtle progress arc */}
          <circle
            ref={innerArcRef}
            cx={size / 2}
            cy={size / 2}
            r={innerRadius}
            fill="none"
            stroke="url(#innerGradient)"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeDasharray={innerCircumference}
            strokeDashoffset={innerCircumference}
            className="-rotate-90"
            style={{ transformOrigin: "center" }}
          />
        </svg>

        {/* Center content overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {/* Solved number — visually dominant */}
          <span
            ref={numberRef}
            className="tabular-nums text-white"
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: "clamp(2.5rem, 5vw, 3.5rem)",
              fontWeight: 700,
              letterSpacing: "-0.03em",
              lineHeight: 1,
            }}
          >
            0
          </span>

          {/* Decorative label */}
          <div className="flex items-center gap-1.5 mt-2">
            <div
              className="h-[1px] w-6"
              style={{ background: "linear-gradient(90deg, transparent, rgba(0,212,255,0.25))" }}
            />
            <span
              className="text-[10px] tracking-[0.2em] uppercase"
              style={{
                color: "rgba(255,255,255,0.2)",
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 500,
              }}
            >
              solved
            </span>
            <div
              className="h-[1px] w-6"
              style={{ background: "linear-gradient(90deg, rgba(0,212,255,0.25), transparent)" }}
            />
          </div>
        </div>
      </div>

      {/* Completion percentage pill — polished indicator below the ring */}
      <div
        className="mt-5 flex items-center gap-2.5 px-4 py-2 rounded-full"
        style={{
          background: "rgba(0,212,255,0.04)",
          border: "1px solid rgba(0,212,255,0.1)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
        }}
      >
        {/* Tiny progress bar inside the pill */}
        <div
          className="relative h-[3px] rounded-full overflow-hidden"
          style={{ width: "40px", background: "rgba(255,255,255,0.06)" }}
        >
          <div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              width: `${progress}%`,
              background: "linear-gradient(90deg, #00d4ff, #38bdf8)",
              boxShadow: "0 0 6px rgba(0,212,255,0.3)",
              transition: "width 2s cubic-bezier(0.23, 1, 0.32, 1)",
            }}
          />
        </div>
        <span
          className="text-[11px] font-medium tabular-nums tracking-wide"
          style={{
            color: "rgba(0,212,255,0.8)",
            fontFamily: "'Space Grotesk', sans-serif",
          }}
        >
          {progress.toFixed(1)}%
        </span>
        <span
          className="text-[10px] tracking-wider uppercase"
          style={{
            color: "rgba(255,255,255,0.2)",
            fontFamily: "'Space Grotesk', sans-serif",
          }}
        >
          complete
        </span>
      </div>
    </div>
  );
}

// ============================================================
// DIFFICULTY CARD — Refined glass cards with micro-ring
// ============================================================

function DifficultyCard({
  label,
  solved,
  total,
  color,
  delay,
}: {
  label: string;
  solved: number;
  total: number;
  color: string;
  delay: number;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const miniRingRef = useRef<SVGCircleElement>(null);
  const percentage = total > 0 ? (solved / total) * 100 : 0;

  // Mini ring dimensions
  const miniSize = 40;
  const miniStroke = 2.5;
  const miniRadius = (miniSize - miniStroke * 2) / 2;
  const miniCircumference = 2 * Math.PI * miniRadius;

  useEffect(() => {
    if (!barRef.current) return;

    const trigger = ScrollTrigger.create({
      trigger: barRef.current,
      start: "top 90%",
      onEnter: () => {
        gsap.fromTo(
          barRef.current,
          { scaleX: 0, transformOrigin: "left center" },
          { scaleX: 1, duration: 1.2, ease: "power3.out", delay: delay + 0.4 }
        );
      },
    });

    return () => trigger.kill();
  }, [delay]);

  useEffect(() => {
    if (!miniRingRef.current) return;
    const offset = miniCircumference - (percentage / 100) * miniCircumference;

    const trigger = ScrollTrigger.create({
      trigger: miniRingRef.current,
      start: "top 90%",
      onEnter: () => {
        gsap.fromTo(
          miniRingRef.current,
          { strokeDashoffset: miniCircumference },
          { strokeDashoffset: offset, duration: 1.8, ease: "power3.out", delay: delay + 0.3 }
        );
      },
    });

    return () => trigger.kill();
  }, [percentage, miniCircumference, delay]);

  // Tilt on hover
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const tiltX = ((y - centerY) / centerY) * -4;
    const tiltY = ((x - centerX) / centerX) * 4;
    cardRef.current.style.transform = `perspective(600px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.01)`;
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = "perspective(600px) rotateX(0) rotateY(0) scale(1)";
  };

  return (
    <div
      ref={cardRef}
      className="group relative rounded-2xl p-5 sm:p-6 overflow-hidden cursor-default"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        background: "rgba(255,255,255,0.015)",
        border: "1px solid rgba(255,255,255,0.06)",
        transition: "transform 0.15s ease-out, border-color 0.4s ease, box-shadow 0.4s ease",
        willChange: "transform",
      }}
    >
      {/* Hover glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl"
        style={{ background: `radial-gradient(250px circle at 50% 50%, ${color}06, transparent 70%)` }}
      />
      {/* Hover border glow */}
      <div
        className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ boxShadow: `inset 0 0 0 1px ${color}15` }}
      />

      <div className="relative z-10">
        {/* Header: label + mini ring */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: color, boxShadow: `0 0 6px ${color}50` }}
            />
            <span
              className="text-[11px] tracking-[0.2em] uppercase font-medium"
              style={{ color, fontFamily: "'Space Grotesk', sans-serif" }}
            >
              {label}
            </span>
          </div>

          {/* Mini progress ring */}
          <div className="relative">
            <svg width={miniSize} height={miniSize} className="-rotate-90">
              <circle
                cx={miniSize / 2}
                cy={miniSize / 2}
                r={miniRadius}
                fill="none"
                stroke="rgba(255,255,255,0.04)"
                strokeWidth={miniStroke}
              />
              <circle
                ref={miniRingRef}
                cx={miniSize / 2}
                cy={miniSize / 2}
                r={miniRadius}
                fill="none"
                stroke={color}
                strokeWidth={miniStroke}
                strokeLinecap="round"
                strokeDasharray={miniCircumference}
                strokeDashoffset={miniCircumference}
                style={{ opacity: 0.7 }}
              />
            </svg>
            <span
              className="absolute inset-0 flex items-center justify-center text-[9px] tabular-nums font-medium"
              style={{ color: "rgba(255,255,255,0.4)", fontFamily: "'Space Grotesk', sans-serif" }}
            >
              {Math.round(percentage)}%
            </span>
          </div>
        </div>

        {/* Solved count */}
        <div className="flex items-baseline gap-1.5 mb-4">
          <span
            className="text-3xl sm:text-4xl font-bold text-white tabular-nums"
            style={{ fontFamily: "'Space Grotesk', sans-serif", letterSpacing: "-0.02em" }}
          >
            <AnimatedCounter value={solved} delay={delay} />
          </span>
          <span
            className="text-sm"
            style={{ color: "rgba(255,255,255,0.2)", fontFamily: "'Inter', sans-serif" }}
          >
            / {total}
          </span>
        </div>

        {/* Progress bar */}
        <div className="h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.04)" }}>
          <div
            ref={barRef}
            className="h-full rounded-full"
            style={{
              width: `${percentage}%`,
              background: `linear-gradient(90deg, ${color}, ${color}aa)`,
              boxShadow: `0 0 8px ${color}20`,
              transform: "scaleX(0)",
            }}
          />
        </div>
      </div>
    </div>
  );
}

// ============================================================
// STAT CARD — for the statistics grid
// ============================================================

function StatCard({
  label,
  value,
  icon,
  color = "rgba(255,255,255,0.5)",
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const tiltX = ((y - centerY) / centerY) * -3;
    const tiltY = ((x - centerX) / centerX) * 3;
    cardRef.current.style.transform = `perspective(600px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.01)`;
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = "perspective(600px) rotateX(0) rotateY(0) scale(1)";
  };

  return (
    <div
      ref={cardRef}
      className="group rounded-2xl p-4 sm:p-5 cursor-default overflow-hidden relative"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        background: "rgba(255,255,255,0.015)",
        border: "1px solid rgba(255,255,255,0.06)",
        transition: "transform 0.15s ease-out, border-color 0.4s ease",
        willChange: "transform",
      }}
    >
      {/* Hover glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl"
        style={{ background: `radial-gradient(200px circle at 50% 50%, ${color}06, transparent 70%)` }}
      />
      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-2">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300 group-hover:scale-110"
            style={{ background: `${color}10`, color }}
          >
            {icon}
          </div>
          <span
            className="text-[10px] sm:text-xs tracking-[0.15em] uppercase"
            style={{ color: "rgba(255,255,255,0.35)", fontFamily: "'Space Grotesk', sans-serif" }}
          >
            {label}
          </span>
        </div>
        <div
          className="text-xl sm:text-2xl font-bold text-white tabular-nums"
          style={{ fontFamily: "'Space Grotesk', sans-serif", letterSpacing: "-0.01em" }}
        >
          {typeof value === "number" ? (
            <AnimatedCounter value={value} delay={0.1} />
          ) : (
            value
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// ACTIVITY HEATMAP
// ============================================================

function ActivityHeatmap({ calendarData }: { calendarData: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  let submissionMap: Record<string, number> = {};
  try {
    submissionMap = JSON.parse(calendarData);
  } catch {
    return null;
  }

  // Build last 365 days
  const today = new Date();
  const days: { date: Date; count: number; dateStr: string }[] = [];

  for (let i = 364; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);
    const timestamp = Math.floor(date.getTime() / 1000).toString();
    const count = submissionMap[timestamp] || 0;
    const dateStr = date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    days.push({ date, count, dateStr });
  }

  // Group by weeks
  const weeks: typeof days[] = [];
  let currentWeek: typeof days = [];

  // Pad the first week
  const firstDayOfWeek = days[0].date.getDay();
  for (let i = 0; i < firstDayOfWeek; i++) {
    currentWeek.push({ date: new Date(0), count: -1, dateStr: "" });
  }

  for (const day of days) {
    currentWeek.push(day);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }
  if (currentWeek.length > 0) {
    weeks.push(currentWeek);
  }

  const getColor = (count: number): string => {
    if (count < 0) return "transparent";
    if (count === 0) return "rgba(255,255,255,0.03)";
    if (count <= 2) return "rgba(0,212,255,0.15)";
    if (count <= 5) return "rgba(0,212,255,0.3)";
    if (count <= 10) return "rgba(0,212,255,0.5)";
    return "rgba(0,212,255,0.75)";
  };

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  useEffect(() => {
    if (!containerRef.current) return;
    const cells = containerRef.current.querySelectorAll(".heatmap-cell");
    gsap.fromTo(
      cells,
      { opacity: 0, scale: 0 },
      {
        opacity: 1, scale: 1, duration: 0.3, ease: "back.out(1.5)", stagger: 0.003,
        scrollTrigger: { trigger: containerRef.current, start: "top 85%", toggleActions: "play none none none" },
      }
    );
  }, []);

  return (
    <div ref={containerRef}>
      {/* Month labels */}
      <div className="flex mb-2 overflow-x-auto scrollbar-hide" style={{ paddingLeft: "28px" }}>
        {weeks.map((week, weekIndex) => {
          const firstValidDay = week.find((d) => d.count >= 0);
          if (!firstValidDay) return null;
          const monthIdx = firstValidDay.date.getMonth();
          const dayOfMonth = firstValidDay.date.getDate();
          // Show month label on first week of each month
          if (dayOfMonth <= 7) {
            return (
              <span
                key={weekIndex}
                className="text-[9px] sm:text-[10px] flex-shrink-0"
                style={{
                  width: "13px",
                  color: "rgba(255,255,255,0.25)",
                  fontFamily: "'Space Grotesk', sans-serif",
                }}
              >
                {months[monthIdx]}
              </span>
            );
          }
          return <span key={weekIndex} className="flex-shrink-0" style={{ width: "13px" }} />;
        })}
      </div>

      {/* Grid */}
      <div className="flex gap-[1px] overflow-x-auto scrollbar-hide pb-2">
        {/* Day labels */}
        <div className="flex flex-col gap-[1px] mr-1 flex-shrink-0">
          {["", "Mon", "", "Wed", "", "Fri", ""].map((d, i) => (
            <span
              key={i}
              className="text-[9px] h-[11px] flex items-center"
              style={{ color: "rgba(255,255,255,0.2)", fontFamily: "'Space Grotesk', sans-serif" }}
            >
              {d}
            </span>
          ))}
        </div>

        {/* Weeks */}
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="flex flex-col gap-[1px] flex-shrink-0">
            {week.map((day, dayIndex) => (
              <div
                key={dayIndex}
                className="heatmap-cell group relative"
                style={{
                  width: "11px",
                  height: "11px",
                  borderRadius: "2px",
                  background: getColor(day.count),
                  transition: "background 0.2s ease",
                }}
              >
                {day.count >= 0 && (
                  <div
                    className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 rounded text-[10px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50"
                    style={{
                      background: "rgba(0,0,0,0.9)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      color: "rgba(255,255,255,0.8)",
                      fontFamily: "'Space Grotesk', sans-serif",
                    }}
                  >
                    {day.count} submission{day.count !== 1 ? "s" : ""} on {day.dateStr}
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-end gap-2 mt-3">
        <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.25)", fontFamily: "'Space Grotesk', sans-serif" }}>Less</span>
        {[0, 1, 3, 6, 11].map((count, i) => (
          <div
            key={i}
            style={{
              width: "10px",
              height: "10px",
              borderRadius: "2px",
              background: getColor(count),
            }}
          />
        ))}
        <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.25)", fontFamily: "'Space Grotesk', sans-serif" }}>More</span>
      </div>
    </div>
  );
}

// ============================================================
// RECENT SUBMISSIONS
// ============================================================

function RecentSubmissions({ submissions }: { submissions: LeetCodeData["recentSubmissions"] }) {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!listRef.current) return;
    const items = listRef.current.querySelectorAll(".recent-item");
    gsap.fromTo(
      items,
      { opacity: 0, x: -20 },
      {
        opacity: 1, x: 0, duration: 0.5, ease: "power3.out", stagger: 0.06,
        scrollTrigger: { trigger: listRef.current, start: "top 88%", toggleActions: "play none none none" },
      }
    );
  }, []);

  if (submissions.length === 0) return null;

  const formatDate = (timestamp: string) => {
    const date = new Date(parseInt(timestamp) * 1000);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffHours < 1) return "Just now";
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div ref={listRef} className="space-y-1.5">
      {submissions.slice(0, 8).map((sub, index) => (
        <a
          key={sub.id || `${sub.titleSlug}-${index}`}
          href={`https://leetcode.com/problems/${sub.titleSlug}/`}
          target="_blank"
          rel="noopener noreferrer"
          className="recent-item group flex items-center justify-between p-3 sm:p-3.5 rounded-xl transition-all duration-300 no-underline"
          style={{
            background: "rgba(255,255,255,0.015)",
            border: "1px solid rgba(255,255,255,0.04)",
            textDecoration: "none",
            opacity: 0,
          }}
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {/* Index number */}
            <span
              className="text-[10px] tabular-nums w-4 text-center flex-shrink-0"
              style={{ color: "rgba(255,255,255,0.15)", fontFamily: "'Space Grotesk', sans-serif" }}
            >
              {index + 1}
            </span>
            <div
              className="w-1.5 h-1.5 rounded-full flex-shrink-0 transition-all duration-300 group-hover:scale-150"
              style={{ background: "#10b981", boxShadow: "0 0 6px rgba(16,185,129,0.4)" }}
            />
            <span
              className="text-sm text-white truncate group-hover:text-[#00d4ff] transition-colors duration-300"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              {sub.title}
            </span>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0 ml-3">
            <span
              className="text-[11px]"
              style={{ color: "rgba(255,255,255,0.2)", fontFamily: "'Inter', sans-serif" }}
            >
              {formatDate(sub.timestamp)}
            </span>
            {/* Arrow on hover */}
            <svg
              width="12" height="12" viewBox="0 0 24 24" fill="none"
              stroke="rgba(0,212,255,0.4)" strokeWidth="2" strokeLinecap="round"
              className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 -translate-x-1 group-hover:translate-x-0"
              style={{ transition: "opacity 0.3s, transform 0.3s" }}
            >
              <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
            </svg>
          </div>
        </a>
      ))}
    </div>
  );
}

// ============================================================
// SKILLS TAGS
// ============================================================

function SkillsTags({ skills }: { skills: LeetCodeData["skills"] }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const tags = containerRef.current.querySelectorAll(".skill-tag");
    gsap.fromTo(
      tags,
      { opacity: 0, scale: 0.8, y: 10 },
      {
        opacity: 1, scale: 1, y: 0, duration: 0.4, ease: "back.out(1.5)", stagger: 0.03,
        scrollTrigger: { trigger: containerRef.current, start: "top 88%", toggleActions: "play none none none" },
      }
    );
  }, []);

  if (!skills) return null;

  const allSkills = [
    ...skills.fundamental.map((s) => ({ ...s, tier: "fundamental" as const })),
    ...skills.intermediate.map((s) => ({ ...s, tier: "intermediate" as const })),
    ...skills.advanced.map((s) => ({ ...s, tier: "advanced" as const })),
  ]
    .filter((s) => s.problemsSolved > 0)
    .sort((a, b) => b.problemsSolved - a.problemsSolved)
    .slice(0, 24);

  const tierColors = {
    fundamental: "#10b981",
    intermediate: "#00d4ff",
    advanced: "#a855f7",
  };

  return (
    <div ref={containerRef} className="flex flex-wrap gap-2">
      {allSkills.map((skill) => (
        <div
          key={skill.tagSlug}
          className="skill-tag group flex items-center gap-2 px-3 py-1.5 rounded-full cursor-default transition-all duration-300 hover:scale-105"
          style={{
            background: `${tierColors[skill.tier]}06`,
            border: `1px solid ${tierColors[skill.tier]}15`,
            opacity: 0,
          }}
        >
          <span
            className="text-xs font-medium"
            style={{ color: tierColors[skill.tier], fontFamily: "'Space Grotesk', sans-serif" }}
          >
            {skill.tagName}
          </span>
          <span
            className="text-[10px] tabular-nums px-1.5 py-0.5 rounded-full font-medium"
            style={{
              background: `${tierColors[skill.tier]}10`,
              color: "rgba(255,255,255,0.5)",
              fontFamily: "'Space Grotesk', sans-serif",
            }}
          >
            {skill.problemsSolved}
          </span>
        </div>
      ))}
    </div>
  );
}

// ============================================================
// LANGUAGES BAR CHART
// ============================================================

function LanguageBars({ languages }: { languages: LeetCodeData["languages"] }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const bars = containerRef.current.querySelectorAll(".lang-bar");
    const items = containerRef.current.querySelectorAll(".lang-item");

    gsap.fromTo(
      items,
      { opacity: 0, x: -15 },
      {
        opacity: 1, x: 0, duration: 0.5, ease: "power3.out", stagger: 0.08,
        scrollTrigger: { trigger: containerRef.current, start: "top 88%", toggleActions: "play none none none" },
      }
    );

    gsap.to(bars, {
      scaleX: 1, duration: 1.2, ease: "power3.out", stagger: 0.1, delay: 0.3,
      scrollTrigger: { trigger: containerRef.current, start: "top 88%", toggleActions: "play none none none" },
    });
  }, []);

  if (languages.length === 0) return null;

  const sorted = [...languages]
    .filter((l) => l.problemsSolved > 0)
    .sort((a, b) => b.problemsSolved - a.problemsSolved)
    .slice(0, 6);

  const maxSolved = sorted[0]?.problemsSolved || 1;
  const totalSolved = sorted.reduce((sum, l) => sum + l.problemsSolved, 0);

  const langColors: Record<string, string> = {
    "C++": "#f34b7d",
    Java: "#f89820",
    Python: "#3776ab",
    "Python3": "#3776ab",
    JavaScript: "#f7df1e",
    TypeScript: "#3178c6",
    C: "#a8b9cc",
    "C#": "#239120",
    Go: "#00add8",
    Rust: "#dea584",
    Ruby: "#cc342d",
    Swift: "#fa7343",
    Kotlin: "#7f52ff",
    MySQL: "#4479a1",
    Dart: "#00b4ab",
  };

  return (
    <div ref={containerRef} className="space-y-3.5">
      {sorted.map((lang) => {
        const width = (lang.problemsSolved / maxSolved) * 100;
        const pct = totalSolved > 0 ? ((lang.problemsSolved / totalSolved) * 100).toFixed(0) : "0";
        const color = langColors[lang.languageName] || "#00d4ff";

        return (
          <div key={lang.languageName} className="lang-item group" style={{ opacity: 0 }}>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ background: color, opacity: 0.7 }} />
                <span
                  className="text-xs font-medium"
                  style={{ color: "rgba(255,255,255,0.7)", fontFamily: "'Space Grotesk', sans-serif" }}
                >
                  {lang.languageName}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className="text-[10px] tabular-nums"
                  style={{ color: "rgba(255,255,255,0.2)", fontFamily: "'Space Grotesk', sans-serif" }}
                >
                  {pct}%
                </span>
                <span
                  className="text-xs tabular-nums font-medium"
                  style={{ color: "rgba(255,255,255,0.4)", fontFamily: "'Space Grotesk', sans-serif" }}
                >
                  {lang.problemsSolved}
                </span>
              </div>
            </div>
            <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.04)" }}>
              <div
                className="lang-bar h-full rounded-full transition-shadow duration-300 group-hover:shadow-[0_0_8px_rgba(255,255,255,0.1)]"
                style={{
                  width: `${width}%`,
                  background: `linear-gradient(90deg, ${color}cc, ${color})`,
                  opacity: 0.75,
                  transform: "scaleX(0)",
                  transformOrigin: "left center",
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ============================================================
// ERROR STATE
// ============================================================

function ErrorState() {
  return (
    <div className="text-center py-16">
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v4M12 16h.01" />
        </svg>
      </div>
      <p
        className="text-base mb-2 text-white"
        style={{ fontFamily: "'Space Grotesk', sans-serif" }}
      >
        LeetCode statistics are temporarily unavailable
      </p>
      <p
        className="text-sm mb-6"
        style={{ color: "rgba(255,255,255,0.35)", fontFamily: "'Inter', sans-serif" }}
      >
        The data source may be experiencing issues. Please try again later.
      </p>
      <a
        href={LEETCODE_PROFILE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="magnetic-btn inline-flex"
      >
        <span className="flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3" />
          </svg>
          View LeetCode Profile
        </span>
      </a>
    </div>
  );
}

// ============================================================
// LOADING STATE
// ============================================================

function LoadingState() {
  return (
    <div className="space-y-8">
      {/* Header skeleton */}
      <div className="flex items-center gap-4">
        <Skeleton className="w-16 h-16 rounded-2xl" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-3 w-32" />
        </div>
      </div>
      {/* Cards skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Skeleton className="h-32 rounded-2xl" />
        <Skeleton className="h-32 rounded-2xl" />
        <Skeleton className="h-32 rounded-2xl" />
      </div>
      {/* Stats grid skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-40 rounded-2xl" />

      <style>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function LeetCodeStats() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const [data, setData] = useState<LeetCodeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Fetch data
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);
      const result = await fetchLeetCodeData();
      // Check if at least profile or solvedStats were fetched
      if (!result.profile && !result.solvedStats) {
        setError(true);
      } else {
        setData(result);
      }
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Entrance animations
  useEffect(() => {
    if (loading || error) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(headingRef.current, { opacity: 0, y: 60, filter: "blur(10px)" }, {
        opacity: 1, y: 0, filter: "blur(0px)", duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: headingRef.current, start: "top 85%", toggleActions: "play none none none" },
      });

      if (contentRef.current) {
        const cards = contentRef.current.querySelectorAll(".lc-animate");
        gsap.fromTo(cards, { opacity: 0, y: 40 }, {
          opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.08,
          scrollTrigger: { trigger: contentRef.current, start: "top 85%", toggleActions: "play none none none" },
        });

        // Animate language bars
        const langBars = contentRef.current.querySelectorAll(".lang-bar");
        gsap.to(langBars, {
          scaleX: 1, duration: 1.2, ease: "power3.out", stagger: 0.1,
          scrollTrigger: { trigger: langBars[0]?.parentElement?.parentElement, start: "top 85%", toggleActions: "play none none none" },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [loading, error, data]);

  // Compute derived stats
  const totalSolved = data?.solvedStats?.acSubmissionNum?.find((s) => s.difficulty === "All")?.count || 0;
  const totalQuestions = data?.solvedStats?.allQuestionsCount?.find((s) => s.difficulty === "All")?.count || 0;
  const easySolved = data?.solvedStats?.acSubmissionNum?.find((s) => s.difficulty === "Easy")?.count || 0;
  const easyTotal = data?.solvedStats?.allQuestionsCount?.find((s) => s.difficulty === "Easy")?.count || 0;
  const mediumSolved = data?.solvedStats?.acSubmissionNum?.find((s) => s.difficulty === "Medium")?.count || 0;
  const mediumTotal = data?.solvedStats?.allQuestionsCount?.find((s) => s.difficulty === "Medium")?.count || 0;
  const hardSolved = data?.solvedStats?.acSubmissionNum?.find((s) => s.difficulty === "Hard")?.count || 0;
  const hardTotal = data?.solvedStats?.allQuestionsCount?.find((s) => s.difficulty === "Hard")?.count || 0;

  const totalSubmissions = data?.solvedStats?.totalSubmissionNum?.find((s) => s.difficulty === "All")?.submissions || 0;
  const totalAccepted = data?.solvedStats?.acSubmissionNum?.find((s) => s.difficulty === "All")?.submissions || 0;
  const acceptanceRate = totalSubmissions > 0 ? ((totalAccepted / totalSubmissions) * 100) : 0;

  const progress = totalQuestions > 0 ? (totalSolved / totalQuestions) * 100 : 0;

  return (
    <section ref={sectionRef} className="relative z-10 section-padding max-w-7xl mx-auto">
      {/* Section Heading */}
      <h2
        ref={headingRef}
        className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 tracking-tight"
        style={{ fontFamily: "'Space Grotesk', sans-serif" }}
      >
        <span className="gradient-text">LeetCode Progress</span>
      </h2>
      <p
        className="text-base sm:text-lg mb-12 max-w-xl"
        style={{ color: "rgba(255,255,255,0.4)", fontFamily: "'Inter', sans-serif" }}
      >
        Competitive programming & algorithmic problem solving — dynamically synced.
      </p>

      {/* Loading */}
      {loading && <LoadingState />}

      {/* Error */}
      {!loading && error && <ErrorState />}

      {/* Data loaded */}
      {!loading && !error && data && (
        <div ref={contentRef} className="space-y-8">

          {/* ======== PROFILE HEADER ======== */}
          <div className="lc-animate flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 sm:p-6 rounded-2xl" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="flex items-center gap-4">
              {data.profile?.userAvatar && (
                <img
                  src={data.profile.userAvatar}
                  alt={LEETCODE_USERNAME}
                  className="w-14 h-14 rounded-xl object-cover"
                  style={{ border: "1px solid rgba(255,255,255,0.1)" }}
                />
              )}
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                    {LEETCODE_USERNAME}
                  </h3>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFA116" strokeWidth="2">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                </div>
                <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.35)", fontFamily: "'Inter', sans-serif" }}>
                  Competitive Programming & Problem Solving
                </p>
              </div>
            </div>
            <a
              href={LEETCODE_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium tracking-wider uppercase no-underline transition-all duration-300"
              style={{
                background: "rgba(255,161,22,0.08)",
                border: "1px solid rgba(255,161,22,0.2)",
                color: "#FFA116",
                fontFamily: "'Space Grotesk', sans-serif",
                textDecoration: "none",
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3" />
              </svg>
              View Profile
            </a>
          </div>

          {/* ======== TOTAL PROGRESS + DIFFICULTY BREAKDOWN ======== */}
          <div className="lc-animate grid grid-cols-1 lg:grid-cols-5 gap-4">
            {/* Premium Progress Visualization */}
            <div
              className="lg:col-span-2 relative flex flex-col items-center justify-center p-6 sm:p-8 rounded-2xl overflow-hidden group"
              style={{
                background: "rgba(255,255,255,0.015)",
                border: "1px solid rgba(255,255,255,0.06)",
                transition: "border-color 0.5s ease, box-shadow 0.5s ease",
              }}
            >
              {/* Hover glow */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
                style={{
                  background: "radial-gradient(ellipse at 50% 40%, rgba(0,212,255,0.04) 0%, transparent 70%)",
                }}
              />
              {/* Corner accents */}
              <div className="absolute top-3 left-3 w-6 h-[1px]" style={{ background: "linear-gradient(90deg, rgba(0,212,255,0.2), transparent)" }} />
              <div className="absolute top-3 left-3 h-6 w-[1px]" style={{ background: "linear-gradient(180deg, rgba(0,212,255,0.2), transparent)" }} />
              <div className="absolute bottom-3 right-3 w-6 h-[1px]" style={{ background: "linear-gradient(270deg, rgba(0,212,255,0.2), transparent)" }} />
              <div className="absolute bottom-3 right-3 h-6 w-[1px]" style={{ background: "linear-gradient(0deg, rgba(0,212,255,0.2), transparent)" }} />

              {/* Label */}
              <div className="flex items-center gap-2 mb-4">
                <div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: "#00d4ff", boxShadow: "0 0 6px rgba(0,212,255,0.4)" }}
                />
                <span
                  className="text-[10px] tracking-[0.25em] uppercase font-medium"
                  style={{ color: "rgba(255,255,255,0.3)", fontFamily: "'Space Grotesk', sans-serif" }}
                >
                  Total Progress
                </span>
              </div>

              {/* The visualization */}
              <ProgressVisualization
                totalSolved={totalSolved}
                progress={progress}
              />
            </div>

            {/* Difficulty Cards */}
            <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <DifficultyCard label="Easy" solved={easySolved} total={easyTotal} color="#10b981" delay={0.1} />
              <DifficultyCard label="Medium" solved={mediumSolved} total={mediumTotal} color="#FFA116" delay={0.2} />
              <DifficultyCard label="Hard" solved={hardSolved} total={hardTotal} color="#ef4444" delay={0.3} />
            </div>
          </div>

          {/* ======== STATISTICS GRID ======== */}
          <div className="lc-animate grid grid-cols-2 md:grid-cols-4 gap-3">
            {data.profile && data.profile.ranking > 0 && (
              <StatCard
                label="Global Rank"
                value={data.profile.ranking.toLocaleString()}
                icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>}
                color="#FFA116"
              />
            )}
            {acceptanceRate > 0 && (
              <StatCard
                label="Acceptance"
                value={`${acceptanceRate.toFixed(1)}%`}
                icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>}
                color="#10b981"
              />
            )}
            {data.contest && data.contest.rating > 0 && (
              <StatCard
                label="Contest Rating"
                value={Math.round(data.contest.rating)}
                icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5C7 4 7 7 7 7M18 9h1.5a2.5 2.5 0 0 0 0-5C17 4 17 7 17 7" /><path d="M4 22h16" /><path d="M10 22V2h4v20" /><rect x="6" y="12" width="12" height="10" rx="2" /></svg>}
                color="#a855f7"
              />
            )}
            {data.contest && data.contest.attendedContestsCount > 0 && (
              <StatCard
                label="Contests"
                value={data.contest.attendedContestsCount}
                icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>}
                color="#00d4ff"
              />
            )}
            {totalSubmissions > 0 && (
              <StatCard
                label="Submissions"
                value={totalSubmissions}
                icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12" /><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" /></svg>}
                color="#ec4899"
              />
            )}
            {data.calendar && data.calendar.streak > 0 && (
              <StatCard
                label="Current Streak"
                value={`${data.calendar.streak} days`}
                icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>}
                color="#f59e0b"
              />
            )}
            {data.calendar && data.calendar.totalActiveDays > 0 && (
              <StatCard
                label="Active Days"
                value={data.calendar.totalActiveDays}
                icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>}
                color="#06b6d4"
              />
            )}
            {data.contest && data.contest.globalRanking > 0 && (
              <StatCard
                label="Contest Rank"
                value={data.contest.globalRanking.toLocaleString()}
                icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M18 20V10M12 20V4M6 20v-6" /></svg>}
                color="#8b5cf6"
              />
            )}
          </div>

          {/* ======== HEATMAP ======== */}
          {data.calendar?.submissionCalendar && (
            <div
              className="lc-animate p-5 sm:p-6 rounded-2xl"
              style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}
            >
              <div className="flex items-center gap-3 mb-5">
                <div className="w-2 h-2 rounded-full" style={{ background: "#00d4ff", boxShadow: "0 0 8px rgba(0,212,255,0.4)" }} />
                <span className="text-xs tracking-[0.2em] uppercase font-medium" style={{ color: "#00d4ff", fontFamily: "'Space Grotesk', sans-serif" }}>
                  Submission Activity — {new Date().getFullYear()}
                </span>
              </div>
              <ActivityHeatmap calendarData={data.calendar.submissionCalendar} />
            </div>
          )}

          {/* ======== RECENT ACTIVITY + LANGUAGES ======== */}
          <div className="lc-animate grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Recent Submissions */}
            {data.recentSubmissions.length > 0 && (
              <div
                className="p-5 sm:p-6 rounded-2xl"
                style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}
              >
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-2 h-2 rounded-full" style={{ background: "#10b981", boxShadow: "0 0 8px rgba(16,185,129,0.4)" }} />
                  <span className="text-xs tracking-[0.2em] uppercase font-medium" style={{ color: "#10b981", fontFamily: "'Space Grotesk', sans-serif" }}>
                    Recent Accepted
                  </span>
                </div>
                <RecentSubmissions submissions={data.recentSubmissions} />
              </div>
            )}

            {/* Languages */}
            {data.languages.length > 0 && (
              <div
                className="p-5 sm:p-6 rounded-2xl"
                style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}
              >
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-2 h-2 rounded-full" style={{ background: "#a855f7", boxShadow: "0 0 8px rgba(168,85,247,0.4)" }} />
                  <span className="text-xs tracking-[0.2em] uppercase font-medium" style={{ color: "#a855f7", fontFamily: "'Space Grotesk', sans-serif" }}>
                    Languages Used
                  </span>
                </div>
                <LanguageBars languages={data.languages} />
              </div>
            )}
          </div>

          {/* ======== SKILLS & TOPICS ======== */}
          {data.skills && (
            <div
              className="lc-animate p-5 sm:p-6 rounded-2xl"
              style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}
            >
              <div className="flex items-center gap-3 mb-5">
                <div className="w-2 h-2 rounded-full" style={{ background: "#ec4899", boxShadow: "0 0 8px rgba(236,72,153,0.4)" }} />
                <span className="text-xs tracking-[0.2em] uppercase font-medium" style={{ color: "#ec4899", fontFamily: "'Space Grotesk', sans-serif" }}>
                  Problem-Solving Topics
                </span>
              </div>
              <SkillsTags skills={data.skills} />
            </div>
          )}

          {/* Data freshness note */}
          <p
            className="text-center text-[10px] sm:text-xs"
            style={{ color: "rgba(255,255,255,0.15)", fontFamily: "'Inter', sans-serif" }}
          >
            Data synced from LeetCode • Refreshes every 10 minutes • Last fetched: {new Date(data.fetchedAt).toLocaleTimeString()}
          </p>
        </div>
      )}

      {/* Shimmer keyframe for skeletons */}
      <style>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </section>
  );
}
