import axios from "axios";
import { useEffect, useMemo, useRef, useState, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ProductInfo from "../components/Card";

export function SpecialOfferSlider({ products = [] }) {
  const topDeals = useMemo(
    () =>
      Array.isArray(products)
        ? products.filter((p) => p.isTopDeal && Number(p.discountPercent) > 8).slice(0, 6)
        : [],
    [products]
  );

  const [current, setCurrent] = useState(0);
  const imgRef = useRef(null);
  const headingRef = useRef(null);
  const priceRef = useRef(null);

  useEffect(() => {
    if (!topDeals.length) return;
    setCurrent(0);
  }, [topDeals.length]);

  useEffect(() => {
    if (!topDeals.length) return;
    const id = setInterval(() => {
      setCurrent((prev) => (prev + 1) % topDeals.length);
    }, 5000);
    return () => clearInterval(id);
  }, [topDeals.length]);

  useEffect(() => {
    if (!topDeals.length) return;
    const elImg = imgRef.current;
    const elH = headingRef.current;
    const elP = priceRef.current;

    if (elImg) {
      elImg.animate(
        [
          { transform: "translateY(6px) scale(0.985)", opacity: 0.7 },
          { transform: "translateY(0) scale(1)", opacity: 1 },
        ],
        { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" }
      );
    }
    if (elH) {
      elH.animate(
        [
          { transform: "translateY(8px)", opacity: 0 },
          { transform: "translateY(0)", opacity: 1 },
        ],
        { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" }
      );
    }
    if (elP) {
      elP.animate(
        [
          { transform: "scale(.96)", filter: "blur(1px)", opacity: 0.6 },
          { transform: "scale(1)", filter: "blur(0px)", opacity: 1 },
        ],
        { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)", delay: 80 }
      );
    }
  }, [current, topDeals.length]);

  if (!topDeals.length) return null;

  const deal = topDeals[current];
  const priceText =
    typeof deal?.discountPrice === "number"
      ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(deal.discountPrice)
      : deal?.discountPrice ?? "";

  return (
    <section className="relative w-full min-h-[calc(100svh-64px)] overflow-hidden isolate bg-[#0b1020]">
      <div aria-hidden className="absolute inset-0 -z-20 bg-[radial-gradient(1200px_600px_at_75%_40%,#ff478c20,transparent_60%)]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-br from-indigo-800 via-fuchsia-700 to-rose-600 opacity-[.85] mix-blend-screen" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-black/20 via-transparent to-black/40" />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-10 py-10 md:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div className="text-white/95">
            <div className="mb-5">
              <span className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-[11px] md:text-xs font-semibold tracking-wide bg-white/10 text-white/90 backdrop-blur ring-1 ring-white/15 shadow-sm">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_2px_rgba(16,185,129,.5)]" />
                {Number(deal?.discountPercent) || 0}% OFF
              </span>
            </div>

            <h2 ref={headingRef} className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.05] tracking-tight drop-shadow-[0_3px_18px_rgba(0,0,0,.25)]">
              {deal?.name ?? "Top Deal"}
            </h2>

            <p className="mt-4 text-base sm:text-lg text-white/85 max-w-xl">
              Grab this exclusive deal before it runs out. Limited time and limited stock.
            </p>

            <p ref={priceRef} className="mt-6 text-3xl sm:text-4xl font-black text-amber-300 drop-shadow-[0_8px_20px_rgba(251,191,36,.25)]">
              {priceText}
            </p>

            <div className="mt-7">
              <button className="inline-flex items-center gap-2 rounded-xl px-6 py-3 font-semibold text-indigo-800 bg-white shadow-[0_10px_30px_-10px_rgba(255,255,255,.6)] transition-transform duration-200 hover:scale-[1.03] active:scale-[.99] focus:outline-none focus:ring-2 focus:ring-white/60">
                Shop Now
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none" className="opacity-80">
                  <path d="M5 10h10M11 6l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>

          <div className="relative flex justify-center lg:justify-end items-center">
            <div aria-hidden className="absolute -z-10 blur-3xl rounded-full bg-gradient-to-tr from-fuchsia-400/30 via-indigo-400/25 to-cyan-400/25 w-[68vw] max-w-[760px] aspect-square right-[-6%] top-[-4%]" />
            <div className="relative w-[min(70vw,640px)] max-w-[640px] min-w-[260px]">
              <div className="absolute inset-0 rounded-3xl bg-black/5 backdrop-blur-[1px]" aria-hidden />
              <img
                ref={imgRef}
                src={deal?.images?.[0]?.url || deal?.image || ""}
                alt={deal?.name || "Deal"}
                className="w-full max-h-[70vh] object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,.35)] transition-[filter,transform] duration-300 ease-out hover:drop-shadow-[0_24px_60px_rgba(0,0,0,.45)] hover:scale-[1.01]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProductCard({ product, addToCart, onClick }) {
  const [hovered, setHovered] = useState(false);
  const firstImage = product.images[0]?.url;
  const secondImage = product.images[1]?.url || firstImage;

  return (
    <div
      className={"relative rounded-lg shadow transition mb-5 cursor-pointer product-card card-lift"}
      onClick={onClick}
      style={{ backgroundColor: product.pannelcolor , color: product.textcolor }}
    >
      <div
        className={" relative h-48  flex items-center justify-center overflow-hidden"}
        style={{ backgroundColor: product.bgcolor}}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <img
          src={firstImage}
          alt={product.name}
          className={`max-h-48 object-contain absolute transition-opacity duration-500 ease-in-out transform-gpu ${hovered ? "opacity-0" : "opacity-100"}`}
          key={firstImage}
        />
        <img
          src={secondImage}
          alt={product.name}
          className={`max-h-48 object-contain absolute transition-opacity duration-500 ease-in-out transform-gpu ${hovered ? "opacity-100" : "opacity-0"}`}
          key={secondImage}
        />
        <span className="absolute top-2 left-2 bg-black text-white text-xs px-2 py-1 rounded">{product.discountPercent}%</span>
      </div >
      <div className="mt-3 p-3 h-62 ">
        <h1 className="font-medium text-lg mb-2">{product.name}</h1>
        <h3 className="text-gray-600 mb-1">{product.description}</h3>
        <div className="flex gap-2 items-center mb-2 pt-6">
          <h2 className="font-bold">${product.discountPrice}</h2>
          <h2 className="line-through text-gray-500">${product.price}</h2>
        </div>
      
      </div>
    </div>
  );
}

function ProductListItem({ product, addToCart, onClick }) {
  const firstImage = product.images[0]?.url;
  const secondImage = product.images[1]?.url || firstImage;
  const [hovered, setHovered] = useState(false);
  return (
    <div onClick={onClick} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} className="w-full bg-white rounded-xl shadow-lg p-6 flex gap-6 items-start transition-transform duration-200 hover:translate-y-[-4px] hover:shadow-2xl cursor-pointer">
      <div className="w-1/3 flex items-center justify-center">
        <div className="relative w-[260px] h-[260px]">
          <img src={firstImage} alt={product.name} className={`w-full h-full object-contain rounded-md absolute transition-opacity duration-400 ${hovered ? 'opacity-0' : 'opacity-100'}`} />
          <img src={secondImage} alt={product.name} className={`w-full h-full object-contain rounded-md absolute transition-opacity duration-400 ${hovered ? 'opacity-100' : 'opacity-0'}`} />
        </div>
      </div>
      <div className="flex-1">
        <h2 className="text-2xl font-bold text-indigo-800 mb-2">{product.name}</h2>
        <p className="text-neutral-600 mb-4">{product.description}</p>
        <div className="text-sm text-neutral-700 mb-3">
          Brand: <span className="text-pink-600 font-medium">{product.brand}</span>
        </div>
        <div className="flex gap-4 items-center mt-4">
          <button onClick={(e) => { e.stopPropagation(); addToCart(product._id); }} className="px-4 py-2 bg-indigo-600 text-white rounded-full">Add to cart</button>
          <button onClick={(e) => { e.stopPropagation(); onClick && onClick(); }} className="px-4 py-2 border rounded-full">View</button>
        </div>
      </div>
      <div className="w-56 text-right flex flex-col items-end justify-between">
        <div>
          <div className="text-sm text-gray-500 line-through">${product.price}</div>
          <div className="text-2xl font-extrabold text-green-700">${product.discountPrice}</div>
        </div>
        <div className="text-sm text-amber-500">{product.discountPercent}% off</div>
      </div>
    </div>
  );
}
// ...existing code...

export default function Ecommerce() {
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [banner, setBanner] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null); // <-- for modal

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const q = (query || "").trim().toLowerCase();
    if (!q) return products;
    return Array.isArray(products)
      ? products.filter((p) => {
          const name = (p.name || "").toLowerCase();
          const desc = (p.description || "").toLowerCase();
          return name.includes(q) || desc.includes(q);
        })
      : products;
  }, [products, query]);

  // grid-only layout
  const gridRef = useRef(null);
  // GSAP ScrollTrigger entrance animation for product cards when the list changes
  useLayoutEffect(() => {
    try {
      gsap.registerPlugin?.(ScrollTrigger);
    } catch (e) {}

  const grid = gridRef.current;
  if (!grid) return;

  const nodes = Array.from(grid.querySelectorAll('.product-card'));
    if (!nodes.length) return;

    // clean up any existing triggers for these nodes
    nodes.forEach((n, i) => {
      const existing = ScrollTrigger.getById(`card-${i}`);
      if (existing) existing.kill();
    });

    nodes.forEach((node, i) => {
      gsap.fromTo(
        node,
        { y: 22, opacity: 0, scale: 0.985 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.6,
          ease: 'power3.out',
          scrollTrigger: {
            id: `card-${i}`,
            trigger: node,
            start: 'top 92%',
            end: 'top 60%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    });

    return () => {
      nodes.forEach((_, i) => {
        const st = ScrollTrigger.getById(`card-${i}`);
        if (st) st.kill();
      });
    };
  }, [filteredProducts.length]);

  const fetchProducts = async () => {
    setLoading(true);
    setError("");
    try {
      // build URL robustly: prefer VITE_API_URL, fallback to relative `/shop`
      const rawBase = (import.meta.env.VITE_API_URL || "").toString().trim();
      const base = rawBase ? rawBase.replace(/\/+$/, "") : "";
      const url = base ? `${base}/shop` : `/shop`;

      console.debug("Fetching products from:", url);
      const res = await axios.get(url, { withCredentials: true });
      setProducts(res.data || []);
    } catch (e) {
      // show a specific message where possible to help debugging (CORS, 404, network)
      const serverMessage = e?.response?.data?.message || e?.response?.data || e.message;
      const msg = serverMessage || "Failed to load products.";
      setError(msg);
      console.error("Error fetching products:", e);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId) => {
    try {
      setError("");
      const token = localStorage.getItem("token");
      await axios.post(
        `${import.meta.env.VITE_API_URL}/cart/add`,
        { productId, quantity: 1 },
        { withCredentials: true, headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      setBanner("Added to cart!");
      setTimeout(() => setBanner(""), 1500);
    } catch (e) {
      console.error(e);
      setError(e.response?.data?.message || "Failed to add to cart.");
      setTimeout(() => setError(""), 2000);
    }
  };

  // Handler for opening product info
  const handleProductClick = (product) => {
    setSelectedProduct(product);
  };

  // Handler for closing product info
  const handleCloseInfo = () => {
    setSelectedProduct(null);
  };

  return (
    <>
      <div className={`fixed bottom-5 right-5 z-[60] px-4 py-2 rounded-md bg-blue-500 text-white shadow-lg transform transition-all duration-500 ease-in-out ${banner ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"}`}>
        {banner}
      </div>

      <div className={`fixed bottom-5 right-5 z-[60] px-4 py-2 rounded-md bg-red-500 text-white shadow-lg transform transition-all duration-500 ease-in-out ${error ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"}`}>
        {error}
      </div>

      <div className="bg-[#e4e1e3] text-black">
        <section>{loading ? <p className="text-center">Loading...</p> : <SpecialOfferSlider products={products} />}</section>
  <section id="products" className="px-6 py-10">
          {loading ? (
            <p className="text-center">Loading...</p>
          ) : (
            <>
              {/* Search bar - top center */}
              <div className="w-full flex justify-center mb-8">
                <div className="w-full max-w-2xl">
                  <label htmlFor="shop-search" className="sr-only">
                    Search products
                  </label>
                  <div className="relative">
                    <input
                      id="shop-search"
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search products by name or description..."
                      className="w-full rounded-full border border-gray-300 px-4 py-3 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    {query && (
                      <button
                        onClick={() => setQuery("")}
                        aria-label="Clear search"
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-500 hover:text-gray-800"
                      >
                        &times;
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
                {(filteredProducts || []).map((p) => (
                  <ProductCard
                    key={p._id}
                    product={p}
                    addToCart={addToCart}
                    onClick={() => handleProductClick(p)}
                  />
                ))}
              </div>
            </>
          )}
        </section>
        {/* Product Info Modal */}
        {selectedProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backdropFilter: "blur(8px)" }}>
            <div className="absolute inset-0 bg-black/40" onClick={handleCloseInfo} />
            <div className="relative z-10">
              <ProductInfo product={selectedProduct} onAddToCart={addToCart} />
              <button
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 text-2xl"
                onClick={handleCloseInfo}
                aria-label="Close"
                style={{ position: 'absolute', top: 16, right: 16 }}
              >
                &times;
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
