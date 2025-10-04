import { useState } from "react";

export default function ProductInfo({ product, onAddToCart }) {
  const [mainIdx, setMainIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [zoomOpen, setZoomOpen] = useState(false);
  // Use product.images if available, else fallback to empty array
  const images = product?.images?.map(img => img.url || img) || [];

  return (
    <div className=" bg-transparent flex items-center justify-center">
      <div className="w-full max-w-4xl rounded-2xl shadow-xl bg-gradient-to-br from-white via-gray-50 to-zinc-200 dark:from-zinc-900 dark:via-zinc-700 dark:to-zinc-500 p-10 flex flex-col md:flex-row items-center gap-8">
        {/* Left: Product Images */}
        <div className="flex flex-col items-center w-full max-w-sm">
          {/* Main Product Image */}
          {images.length > 0 && (
            <div className="rounded-2xl bg-white flex items-center justify-center w-80 h-80 md:w-96 md:h-96 shadow mb-3">
              <img
                src={images[mainIdx]}
                alt={`Product image ${mainIdx + 1}`}
                className="object-contain h-72 w-72 md:h-80 md:w-80 transition-all duration-200 transform-gpu hover:scale-105 cursor-zoom-in"
                draggable={false}
                onClick={() => setZoomOpen(true)}
              />
            </div>
          )}
          {/* Image Thumbnails */}
          <div className="flex gap-3 mt-1">
            {images.map((img, i) => (
              <button
                key={img}
                type="button"
                tabIndex={0}
                onMouseEnter={() => setMainIdx(i)}
                onFocus={() => setMainIdx(i)}
                onClick={() => setMainIdx(i)}
                className={`rounded-lg border-2 p-1 w-16 h-16 bg-white flex items-center justify-center
                  ${mainIdx === i
                    ? "border-blue-700 shadow"
                    : "border-transparent hover:border-gray-300"
                  } transition`}
              >
                <img
                  src={img}
                  alt={`Thumbnail ${i + 1}`}
                  className="object-contain w-12 h-12"
                />
              </button>
            ))}
          </div>
        </div>
        {/* Right: Product Info */}
        <div className="flex flex-col justify-center flex-1 max-w-lg">
          <h1 className="font-black text-3xl sm:text-4xl tracking-tight text-zinc-800 dark:text-white mb-4">{product?.name}</h1>
          <p className="text-zinc-600 dark:text-zinc-200 mb-2 text-lg font-semibold">{product?.description}</p>
          <div className="mb-2 text-sm text-gray-500">
            <span className="mr-2">Brand: <span className="text-indigo-600">{product?.brand}</span></span>
            <span>Category: <span className="text-pink-600">{product?.category}</span></span>
          </div>
          <div className="flex gap-3 mb-5">
            <span className="font-bold text-green-700 text-xl">₹{product?.discountPrice}</span>
            <span className="line-through text-gray-400 text-lg">₹{product?.price}</span>
            <span className="text-amber-500 font-semibold">{product?.discountPercent ? `${product.discountPercent}% OFF` : null}</span>
          </div>
          <div className="flex items-center gap-2 mb-6">
            <span className="text-blue-700 dark:text-blue-400">
              <svg width={18} height={18} fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/><path d="M12 8v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><circle cx="12" cy="16" r="1" fill="currentColor"/></svg>
            </span>
            <span className="text-zinc-700 dark:text-zinc-100 text-base font-medium">Overview, Materials and Fine Craftsmanship</span>
          </div>
          <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-300 hidden md:block mt-5">
            {product?.details}
          </p>
          {/* Price & Quantity Controls */}
          <div className="flex items-center gap-3 mt-8">
            <span className="font-extrabold text-2xl text-zinc-900 dark:text-white">₹{product?.discountPrice}</span>
            <div className="flex items-center border rounded-md bg-zinc-100 dark:bg-zinc-700 border-zinc-200 dark:border-zinc-600 px-1">
              <button
                onClick={() => setQuantity((q) => Math.max(q - 1, 1))}
                className="w-7 h-7 text-lg font-extrabold text-blue-700 dark:text-blue-400 hover:bg-zinc-200 dark:hover:bg-zinc-600 rounded transition"
                aria-label="Decrease"
                type="button"
              >-</button>
              <input
                className="w-8 text-center bg-transparent text-zinc-900 dark:text-white focus:outline-none font-bold"
                type="number"
                min={1}
                max={99}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Math.min(99, Number(e.target.value) || 1)))}
              />
              <button
                onClick={() => setQuantity((q) => Math.min(q + 1, 99))}
                className="w-7 h-7 text-lg font-extrabold text-blue-700 dark:text-blue-400 hover:bg-zinc-200 dark:hover:bg-zinc-600 rounded transition"
                aria-label="Increase"
                type="button"
              >+</button>
            </div>
            <button
              className="ml-2 px-4 py-2 bg-blue-700 text-white font-semibold rounded shadow hover:bg-blue-900 transition"
              type="button"
              onClick={() => onAddToCart && onAddToCart(product?._id, quantity)}
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
      {/* Zoom overlay */}
      {zoomOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60" onClick={() => setZoomOpen(false)} />
          <div className="relative z-10 max-w-[90vw] max-h-[90vh] p-4">
            <button
              onClick={() => setZoomOpen(false)}
              className="absolute top-2 right-2 bg-white rounded-full p-2 shadow-lg z-20"
              aria-label="Close zoom"
            >
              ×
            </button>
            <img
              src={images[mainIdx]}
              alt={`Zoomed product ${mainIdx + 1}`}
              className="object-contain max-w-[calc(90vw-32px)] max-h-[calc(90vh-32px)] rounded-lg shadow-lg"
            />
          </div>
        </div>
      )}
    </div>
  );
}
