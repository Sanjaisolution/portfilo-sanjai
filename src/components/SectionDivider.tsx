export default function SectionDivider() {
  return (
    <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 md:px-16 py-8">
      <div
        className="h-[1px] w-full"
        style={{
          background: "linear-gradient(90deg, transparent, rgba(0,212,255,0.2) 30%, rgba(168,85,247,0.2) 70%, transparent)",
        }}
      />
    </div>
  );
}
