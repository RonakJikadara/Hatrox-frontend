import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

function Footer() {
  const [username, setUsername] = useState(null);
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    // Only use an explicitly stored username (from Register/Login)
    const stored = localStorage.getItem("username");
    if (stored) setUsername(stored);
  }, []);

  return (
    <footer className="w-full  flex items-center justify-center h-10">
      <section className={`w-full border-t ${isHome ? 'border-transparent bg-zinc-900' : 'border-zinc-200 bg-white'}`}>
        <div className=" px-4 sm:px-6 lg:px-8 py-10">
          <div className={`flex flex-col items-center justify-between gap-6 sm:flex-row ${isHome ? 'text-white' : ''}`}>
            <div className="text-2xl font-black tracking-tight">HATROX</div>
            <p className={`${isHome ? 'text-white/80 text-center' : 'text-center text-zinc-600 sm:text-left'}`}>
              Designed for modern commerce. Built with React + TailwindCSS.
            </p>
            <div className={`flex items-center gap-3 text-sm ${isHome ? 'text-white/90' : 'text-zinc-600'}`}>
              <span className={`font-medium ${isHome ? 'text-white' : 'text-zinc-800'}`}>Developers:</span>
              <span>Tushar</span>
              <span className={`${isHome ? 'text-white/60' : 'text-zinc-400'}`}>•</span>
              <span>Ronak</span>
              <span className={`${isHome ? 'text-white/60' : 'text-zinc-400'}`}>•</span>
              <span>Harsh</span>
            </div>

            <div className={`${isHome ? 'text-white/90 text-sm' : 'text-sm text-zinc-600'}`}>
              Hello, <span className={`font-semibold ${isHome ? 'text-white' : 'text-zinc-800'}`}>{username || "Guest"}</span>
            </div>
          </div>
        </div>
      </section>

    </footer>
  );
}
export default Footer;
