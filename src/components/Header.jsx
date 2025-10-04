import { Link, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import gsap from "gsap";
import axios from "../lib/axios";

function Header() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const logoRef = useRef(null);
  const navRef = useRef(null);

  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem("token"));
  }, [location]);

  useEffect(() => {
    gsap.fromTo(logoRef.current, { opacity: 0 }, { opacity: 1, duration: 3, ease: "power3.out" });
    gsap.fromTo(navRef.current, { x: 150, opacity: 0 }, { x: 0, opacity: 1, duration: 3, ease: "power3.out" });
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY <= 0) {
        gsap.to(logoRef.current, { opacity: 1, y: 0, duration: 0.2, pointerEvents: "auto" });
      } else {
        gsap.to(logoRef.current, { opacity: 0, y: -20, duration: 0.2, pointerEvents: "none" });
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const logout = async () => {
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/auth/logout`, {}, { withCredentials: true });
    } catch (err) {
      console.error("Logout error:", err.response?.data || err.message);
    } finally {
      localStorage.removeItem("token");
      setIsLoggedIn(false);
      navigate("/");
    }
  };

  return (
  <nav className="fixed top-0 left-0 w-full z-[70] flex justify-between items-center px-5 py-3 font-['helvetica_now_display'] bg-transparent pointer-events-auto">
      <div ref={logoRef}>
        <Link to="/" className="inline-block">
          {/* text logo ':X' - white on home-like routes, black elsewhere */}
          <span className={`font-extrabold ${isHomeLike(location.pathname) ? 'text-white' : 'text-black'} text-2xl md:text-3xl`}>
            :X
          </span>
        </Link>
      </div>

  <div ref={navRef} className={`flex gap-5 border-1 border-black/10 p-2 px-5 rounded-full text-sm md:text-base font-semibold ${isHomeLike(location.pathname) ? 'text-white' : ''} bg-white/5 backdrop-blur-md shadow-xl pointer-events-auto`}>
  <Link to="/shop" className={`nav-link ${isHomeLike(location.pathname) ? 'text-white' : ''}`}>Shop</Link>
  {isLoggedIn && <Link to="/cart" className={`nav-link ${isHomeLike(location.pathname) ? 'text-white' : ''}`}>Cart</Link>}
        {!isLoggedIn ? (
          <>
            <Link to="/register" className="hover:underline">Register</Link>
            <Link to="/login" className="hover:underline">Login</Link>
          </>
        ) : (
          <button onClick={logout} className="text-red-600 font-semibold hover:underline">Logout</button>
        )}
      </div>
    </nav>
  );
}

function isHomeLike(pathname) {
  return pathname === '/' || pathname.startsWith('/shop') || pathname.startsWith('/cart');
}

export default Header;
