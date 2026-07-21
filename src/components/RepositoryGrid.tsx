import { useEffect, useRef, useState, useCallback } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface Repository {
  title: string;
  focus: string;
}

interface Category {
  id: string;
  name: string;
  shortName: string;
  color: string;
  icon: React.ReactNode;
  repositories: Repository[];
}

const categories: Category[] = [
  {
    id: "ai-ml", name: "Artificial Intelligence & Machine Learning", shortName: "AI / ML", color: "#a855f7",
    icon: (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a4 4 0 0 1 4 4v1a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4z" /><path d="M12 11v6" /><path d="M8 17a4 4 0 0 0 8 0" /><circle cx="12" cy="6" r="1" fill="currentColor" /><path d="M6 6h.01M18 6h.01M6 18h.01M18 18h.01" /></svg>),
    repositories: [
      { title: "Predictive Employee Churn Engine", focus: "Decision Tree Classifier model engineered for turnover risk." },
      { title: "Algorithmic Employee Salary Regression Framework", focus: "Decision Tree Regressor designed for structured compensation analysis." },
      { title: "Unsupervised Customer Segmentation Pipeline", focus: "K-Means Clustering algorithms for consumer behavioral cohorts." },
      { title: "Predictive Academic Placement Engine", focus: "Predictive pipeline deploying customized Logistic Regression models." },
      { title: "Stochastic Gradient Descent (SGD) Classification System", focus: "Production-ready optimization engine deploying SGD for high-velocity linear classification." },
      { title: "Multivariate Regression Optimizer via SGD", focus: "Multivariate linear regression engine optimized through iterative stochastic gradient descent." },
      { title: "Spam Vector Filter via Support Vector Machines (SVM)", focus: "Classification system implementing SVM models optimized for semantic analysis." },
      { title: "Deep Learning Neural Network Architectures", focus: "Custom training frameworks for feedforward deep neural networks." },
      { title: "Mathematical Logistic Regression from Scratch", focus: "Pure mathematical implementation of logistic regression using custom Gradient Descent calculations." },
    ],
  },
  {
    id: "networking", name: "Networking & Distributed Systems", shortName: "Networking", color: "#00d4ff",
    icon: (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="5" r="2" /><circle cx="5" cy="19" r="2" /><circle cx="19" cy="19" r="2" /><path d="M12 7v4M7 17l3-4M17 17l-3-4" /><circle cx="12" cy="12" r="1" fill="currentColor" /></svg>),
    repositories: [
      { title: "Multi-Client TCP Chat Application", focus: "Low-level network engineering using Java TCP sockets for asynchronous communication." },
      { title: "High-Performance File Transfer Protocol via TCP", focus: "Reliable, socket-based data streaming architecture for rapid packet file delivery." },
      { title: "Bi-Directional TCP Echo Client-Server Architecture", focus: "Infrastructure establishing socket connectivity, handshakes, and echo processing." },
      { title: "Custom HTTP Web Engine for Socket Uploads & Downloads", focus: "Abstraction layers imitating core HTTP protocols to execute programmatic data syncing." },
      { title: "Low-Level Sliding Window Flow Control Protocol", focus: "Simulation of error-control mechanisms and packet flow limits over unstable network nodes." },
      { title: "Stop-and-Wait Protocol Architectural Simulator", focus: "Validation engine tracking latency, sequence confirmation, and transactional timeouts." },
      { title: "Hardware Address Resolution Protocol (ARP/RARP) Emulator", focus: "Network mapping emulation tracking dynamic physical MAC configurations to network IP addresses." },
      { title: "Low-Level Socket Architecture & Packet Analysis Suite", focus: "Environments mapping socket lifecycles, connection handling, and data encapsulation." },
      { title: "Linux Networking Diagnostics & System Command Automation", focus: "Verification infrastructure validating routing tables and paths via raw terminal bindings." },
    ],
  },
  {
    id: "embedded", name: "Embedded Systems & Hardware", shortName: "Embedded", color: "#10b981",
    icon: (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="4" width="16" height="16" rx="2" /><rect x="8" y="8" width="8" height="8" rx="1" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2" /><path d="M6 2v2M18 2v2M6 20v2M18 20v2M2 6h2M2 18h2M20 6h2M20 18h2" /></svg>),
    repositories: [
      { title: "Automated Environmental Lighting Control System", focus: "Real-time embedded logic using Arduino controllers for responsive hardware matrices." },
      { title: "Digital Interfacing & Firmware Framework for ARM Cortex", focus: "Bare-metal low-level programming mapping digital inputs directly to ARM processors." },
      { title: "16x2 Character LCD Dynamic Hardware Display Engine", focus: "Device driver development configuring parallel communication paths to ARM microcontrollers." },
      { title: "4x4 Matrix Keypad Input Decoding Controller", focus: "Software algorithm mapping high/low states to decode hardware coordinates on a matrix array." },
      { title: "Precision Hardware Timer & Square Wave Signal Generator", focus: "Leveraging physical internal device clocks to output highly accurate digital periodic signals." },
      { title: "Electronic Audio Hardware Architecture", focus: "Schematic capture, electrical design rules testing, and routing for an integrated piano canvas in Altium." },
      { title: "10-LED Hardware Sequencer & Gerber Production Architecture", focus: "PCB routing, layer arrangement, and engineering asset manufacturing for a lighting matrix in Altium." },
      { title: "L298 High-Current Dual Motor Driver Hardware Platform", focus: "Power electronics design engineering a resilient PCB layout optimized to dissipate thermal energy." },
      { title: "12V Smart Battery Charger Autocut Circuitry", focus: "Overcharge preventative hardware layout providing safe, automatic terminal cutoff loops built via Eagle." },
      { title: "Gerber Vector to CNC G-Code Optimization Engine", focus: "Programmatic conversion layer scaling raw manufacturing artwork parameters directly into machine-ready CNC tooling files." },
    ],
  },
  {
    id: "cloud", name: "Cloud & Systems Architecture", shortName: "Cloud", color: "#ec4899",
    icon: (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" /><path d="M22 10a4.5 4.5 0 0 0-4.5-4.5" /></svg>),
    repositories: [
      { title: "Isolated Virtual Private Cloud (VPC) Infrastructure", focus: "Cloud architecture isolating private computing resources using subnets, route tables, and gateways." },
      { title: "Cloud Infrastructure Provisioning & Secure Object Storage", focus: "Programmatic orchestration of AWS cloud accounts coupled with secured, encrypted S3 bucket storage endpoints." },
      { title: "Hypervisor Virtualized Infrastructure Deployments", focus: "Engineering sandboxed developer systems utilizing bare-metal and hosted type-2 hypervisors for software environment isolation." },
      { title: "Enterprise Warehouse Management Architecture", focus: "Cloud-native CRM relational structure engineering data entities for complex supply chain asset logging via Salesforce." },
      { title: "Advanced Algorithmic Problem Solving & Data Structures Suite", focus: "Optimized memory management, recursive graphs, search trees, and complexity analysis." },
    ],
  },
];

interface RepoCardProps { repo: Repository; color: string; index: number; }

function RepoCard({ repo, color, index }: RepoCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!cardRef.current || !glowRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const tiltX = ((y - centerY) / centerY) * -10;
    const tiltY = ((x - centerX) / centerX) * 10;
    cardRef.current.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.02, 1.02, 1.02)`;
    glowRef.current.style.opacity = "1";
    glowRef.current.style.background = `radial-gradient(400px circle at ${x}px ${y}px, ${color}18, transparent 60%)`;
  }, [color]);

  const handleMouseLeave = useCallback(() => {
    if (!cardRef.current || !glowRef.current) return;
    cardRef.current.style.transform = "perspective(800px) rotateX(0) rotateY(0) scale3d(1,1,1)";
    glowRef.current.style.opacity = "0";
  }, []);

  return (
    <div
      ref={cardRef}
      className="repo-card group relative rounded-2xl p-5 sm:p-6 cursor-default overflow-hidden"
      style={{
        background: "rgba(255, 255, 255, 0.02)", border: "1px solid rgba(255, 255, 255, 0.05)",
        backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)",
        transition: "transform 0.15s ease-out, border-color 0.4s ease, box-shadow 0.4s ease",
        willChange: "transform", opacity: 0, transform: "translateY(30px)",
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      data-index={index}
    >
      <div ref={glowRef} className="absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-300" style={{ opacity: 0 }} />
      <div className="absolute inset-0 rounded-2xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ boxShadow: `inset 0 0 0 1px ${color}30, 0 0 30px ${color}08` }} />
      <div className="relative z-10">
        <div className="flex items-start gap-3 mb-3">
          <div className="flex-shrink-0 w-2 h-2 rounded-full mt-2" style={{ background: color, boxShadow: `0 0 8px ${color}60` }} />
          <h4 className="text-sm sm:text-base font-semibold text-white leading-snug" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{repo.title}</h4>
        </div>
        <p className="text-xs sm:text-sm leading-relaxed pl-5" style={{ color: "rgba(255, 255, 255, 0.45)", fontFamily: "'Inter', sans-serif" }}>{repo.focus}</p>
        <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ color: `${color}30` }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>
        </div>
      </div>
    </div>
  );
}

interface TabButtonProps { category: Category; isActive: boolean; onClick: () => void; }

function TabButton({ category, isActive, onClick }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium tracking-wide uppercase whitespace-nowrap transition-all duration-300 ${isActive ? "text-white" : "text-white/40 hover:text-white/70"}`}
      style={{
        fontFamily: "'Space Grotesk', sans-serif",
        background: isActive ? `${category.color}15` : "transparent",
        border: isActive ? `1px solid ${category.color}30` : "1px solid transparent",
        boxShadow: isActive ? `0 0 20px ${category.color}10` : "none",
      }}
    >
      <span className="transition-colors duration-300" style={{ color: isActive ? category.color : "currentColor" }}>{category.icon}</span>
      <span className="hidden sm:inline">{category.name}</span>
      <span className="sm:hidden">{category.shortName}</span>
      {isActive && (<span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full" style={{ background: category.color, boxShadow: `0 0 6px ${category.color}` }} />)}
    </button>
  );
}

export default function RepositoryGrid() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState<string>("ai-ml");
  const [isAnimating, setIsAnimating] = useState(false);
  const activeCategoryData = categories.find((c) => c.id === activeCategory) || categories[0];
  const totalRepos = 86;

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(headingRef.current, { opacity: 0, y: 50, filter: "blur(8px)" }, {
        opacity: 1, y: 0, filter: "blur(0px)", duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: headingRef.current, start: "top 85%", toggleActions: "play none none none" },
      });
      gsap.fromTo(tabsRef.current, { opacity: 0, y: 30 }, {
        opacity: 1, y: 0, duration: 0.8, ease: "power3.out",
        scrollTrigger: { trigger: tabsRef.current, start: "top 85%", toggleActions: "play none none none" },
      });
      gsap.fromTo(statsRef.current, { opacity: 0, y: 20 }, {
        opacity: 1, y: 0, duration: 0.8, ease: "power3.out",
        scrollTrigger: { trigger: statsRef.current, start: "top 90%", toggleActions: "play none none none" },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!gridRef.current) return;
    const cards = gridRef.current.querySelectorAll(".repo-card");
    gsap.fromTo(cards, { opacity: 0, y: 30, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "power3.out", stagger: 0.06, delay: 0.1 });
  }, [activeCategory]);

  const handleCategoryChange = useCallback((categoryId: string) => {
    if (categoryId === activeCategory || isAnimating) return;
    setIsAnimating(true);
    const cards = gridRef.current?.querySelectorAll(".repo-card");
    if (cards) {
      gsap.to(cards, { opacity: 0, y: -20, scale: 0.95, duration: 0.3, ease: "power2.in", stagger: 0.02,
        onComplete: () => { setActiveCategory(categoryId); setIsAnimating(false); },
      });
    } else { setActiveCategory(categoryId); setIsAnimating(false); }
  }, [activeCategory, isAnimating]);

  return (
    <div ref={sectionRef} className="mt-20 sm:mt-28">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div>
          <h3 ref={headingRef} className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            <span className="gradient-text">Repository Catalog</span>
          </h3>
          <p className="text-sm sm:text-base max-w-lg" style={{ color: "rgba(255, 255, 255, 0.4)", fontFamily: "'Inter', sans-serif" }}>
            A comprehensive archive of Computer Science & Engineering projects spanning AI, networking, embedded systems, and cloud architecture.
          </p>
        </div>
        <div ref={statsRef} className="flex items-center gap-2 px-4 py-2 rounded-full self-start sm:self-auto" style={{ background: "rgba(255, 255, 255, 0.03)", border: "1px solid rgba(255, 255, 255, 0.06)" }}>
          <span className="text-lg sm:text-xl font-bold gradient-text" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>{totalRepos}</span>
          <span className="text-[10px] sm:text-xs tracking-wider uppercase" style={{ color: "rgba(255, 255, 255, 0.4)", fontFamily: "'Space Grotesk', sans-serif" }}>Repositories</span>
        </div>
      </div>

      <div ref={tabsRef} className="flex items-center gap-2 sm:gap-3 mb-8 pb-2 overflow-x-auto scrollbar-hide" style={{ maskImage: "linear-gradient(90deg, transparent, black 2%, black 98%, transparent)", WebkitMaskImage: "linear-gradient(90deg, transparent, black 2%, black 98%, transparent)" }}>
        {categories.map((category) => (<TabButton key={category.id} category={category} isActive={activeCategory === category.id} onClick={() => handleCategoryChange(category.id)} />))}
      </div>

      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-[2px] rounded-full" style={{ background: `linear-gradient(90deg, ${activeCategoryData.color}, transparent)` }} />
        <span className="text-xs tracking-[0.2em] uppercase font-medium" style={{ color: activeCategoryData.color, fontFamily: "'Space Grotesk', sans-serif" }}>{activeCategoryData.name}</span>
        <span className="text-xs" style={{ color: "rgba(255, 255, 255, 0.25)", fontFamily: "'Inter', sans-serif" }}>— {activeCategoryData.repositories.length} projects</span>
      </div>

      <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {activeCategoryData.repositories.map((repo, index) => (<RepoCard key={`${activeCategory}-${index}`} repo={repo} color={activeCategoryData.color} index={index} />))}
      </div>

      <div className="flex items-center justify-center mt-12">
        <div className="h-[1px] w-32" style={{ background: `linear-gradient(90deg, transparent, ${activeCategoryData.color}30, transparent)` }} />
      </div>
    </div>
  );
}
