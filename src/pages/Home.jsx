import { useMemo, useRef, useEffect } from "react";
function Home() {

  const metaDate = useMemo(() => {
    const now = new Date();
    const fmt = new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
    return fmt.format(now);
  }, []);

  const videoRef = useRef(null);
  const titleRef = useRef(null);
  const subRef = useRef(null);
  const ctaRef = useRef(null);

  useEffect(() => {
    if (videoRef.current) {
      // slower background playback
      try {
        videoRef.current.playbackRate = 0.7;
      } catch (e) {}
    }
    // no animations: keep hero content static and plain
  }, []);

  return (
    <main className="relative min-h-screen bg-black text-white overflow-hidden">
      {/* background video */}
      <video
        ref={videoRef}
        src="/Video/HATROX1.mp4"
        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
        style={{ filter: 'brightness(.6) contrast(1.05) saturate(1)' }}
        autoPlay
        muted
        loop
        playsInline
      />

  {/* overlay (slightly adjusted) */}
  <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-black/55" aria-hidden />

      {/* centered content (hero) - frosted card to match photo-like overlay */}
      <section className="relative z-10 flex items-center justify-center min-h-screen px-6">
        <div className="max-w-4xl w-full mx-auto text-center px-4 md:px-0">
          <h1 ref={titleRef} className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold leading-tight mb-4 text-opacity-100 opacity-100 uppercase tracking-widest">
            <span className="text-amber-300">HATRO:</span>
            <span className="text-slate-200">X</span>
          </h1>
          <p ref={subRef} className="text-base sm:text-lg md:text-xl text-white/80 mb-8 max-w-2xl mx-auto">
            Luxury jewelry reimagined. Discover rings, necklaces, bracelets, and earrings crafted to perfection.
          </p>

          <div ref={ctaRef} className="flex items-center justify-center gap-4">
            <a href="/shop" className="inline-block bg-amber-300 text-black px-6 py-3 rounded-md font-semibold">Shop Collections</a>
          </div>
        </div>
      </section>
    </main>
  );
}



export default Home;
