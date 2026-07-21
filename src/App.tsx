/**
 * App.tsx — Main Application Layout & Orchestration
 *
 * Root component that:
 * 1. Manages the preloader → content transition
 * 2. Initializes GSAP ScrollTrigger
 * 3. Tracks scroll progress for 3D scene coordination
 * 4. Tracks mouse position for 3D interaction
 * 5. Renders all sections in cinematic sequence
 * 6. Manages background gradient shifts
 */

import { useState, useEffect, useRef, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import Preloader from "./components/Preloader";
import Scene3D from "./components/Scene3D";
import Hero from "./components/Hero";
import Experience from "./components/Experience";
import Projects from "./components/Projects";
import LeetCodeStats from "./components/LeetCodeStats";
import Contact from "./components/Contact";
import CustomCursor from "./components/CustomCursor";
import Navigation from "./components/Navigation";
import SectionDivider from "./components/SectionDivider";

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [showPreloader, setShowPreloader] = useState(true);

  const scrollProgress = useRef(0);
  const [scrollVal, setScrollVal] = useState(0);

  const mousePos = useRef({ x: 0, y: 0 });

  const mainRef = useRef<HTMLDivElement>(null);

  const handlePreloaderComplete = useCallback(() => {
    setShowPreloader(false);
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    const trigger = ScrollTrigger.create({
      trigger: mainRef.current,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        scrollProgress.current = self.progress;
        setScrollVal(self.progress);
      },
    });

    ScrollTrigger.refresh();

    return () => {
      trigger.kill();
    };
  }, [isLoaded]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mousePos.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mousePos.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const getBackgroundGradient = () => {
    const progress = scrollVal;
    const r = Math.round(10 + progress * 5 * Math.sin(progress * Math.PI));
    const g = Math.round(10 + progress * 2);
    const b = Math.round(10 + progress * 20 * Math.sin(progress * Math.PI));
    return `radial-gradient(ellipse at 50% 30%, rgb(${r}, ${g}, ${b}) 0%, #0a0a0a 70%)`;
  };

  return (
    <>
      {showPreloader && <Preloader onComplete={handlePreloaderComplete} />}

      {isLoaded && <CustomCursor />}

      {isLoaded && <Navigation />}

      <div className="noise-overlay" />

      {isLoaded && (
        <Scene3D scrollProgress={scrollVal} mousePos={mousePos} />
      )}

      <div
        ref={mainRef}
        className="relative z-10"
        style={{
          background: getBackgroundGradient(),
          transition: "background 0.5s ease",
        }}
      >
        <Hero isLoaded={isLoaded} />

        <div className="h-[30vh]" />

        <div id="projects">
          <Projects />
        </div>

        <SectionDivider />

        <div id="experience">
          <Experience />
        </div>

        <SectionDivider />

        <div id="leetcode">
          <LeetCodeStats />
        </div>

        <SectionDivider />

        <div id="contact">
          <Contact />
        </div>

        <div className="h-[10vh]" />
      </div>
    </>
  );
}
