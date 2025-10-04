import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import Toast from "../components/Toast";

const money = (n) =>
  n.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  });

function ImageGallery({ images }) {
  const [selected, setSelected] = useState(0);
  if (!images || images.length === 0) return null;
  return (
    <div className="flex flex-col items-center pt-5 pl-5">
      <div className="relative w-full max-w-[420px] lg:max-w-[420px] aspect-[4/5] rounded-xl overflow-hidden border-none  mb-1">
        <img
          src={images[selected]}
          alt={`Product preview ${selected + 1}`}
          className="w-full h-full object-cover transition-all"
        />
      </div>
      <div className="flex gap-3 justify-center mt-0 flex-wrap">
        {images.map((img, idx) => (
          <button
            type="button"
            key={idx}
            onClick={() => setSelected(idx)}
            onMouseEnter={() => setSelected(idx)}
            className={`border-2 rounded-md overflow-hidden w-16 h-16 flex-shrink-0 ${
              selected === idx ? "border-neutral-900" : "border-transparent"
            } hover:border-neutral-400 transition`}
            tabIndex={0}
          >
            <img
              src={img}
              alt={`Thumbnail ${idx + 1}`}
              className="object-cover w-full h-full"
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Cart() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [itemStatuses, setItemStatuses] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('itemStatuses') || '{}');
    } catch {
      return {};
    }
  });
  const [statusItems, setStatusItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('statusItems') || '[]');
    } catch {
      return [];
    }
  });
  const [showEmptyDialog, setShowEmptyDialog] = useState(false);

  useEffect(() => {
    fetchCart();
  }, []);

  // Listen for admin updates to orders and sync item statuses
  useEffect(() => {
    const onStatusUpdated = () => {
      try {
        const latest = JSON.parse(localStorage.getItem('statusItems') || '[]');
        setStatusItems(latest);
      } catch {}
    };
    const reconcileFromOrders = () => {
      try {
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        const statusMap = { ...itemStatuses };
        const statusList = [...statusItems];

        orders.forEach((ord) => {
          const ordStatus = ord.status || 'Pending';
          (ord.items || []).forEach((it) => {
            const pid = it.productId;
            const current = statusList.find((x) => x.productId === pid && x.orderId === ord.id);
            const isFinal = (s) => s === 'Approved' || s === 'Cancelled';
            const next = isFinal(current?.status) ? current?.status : ordStatus;
            if (current) current.status = next;
            if (statusMap[pid]) statusMap[pid] = next;
          });
        });

        localStorage.setItem('statusItems', JSON.stringify(statusList));
        localStorage.setItem('itemStatuses', JSON.stringify(statusMap));
        setStatusItems(statusList);
        setItemStatuses(statusMap);
      } catch {}
    };

    const onOrdersUpdated = (e) => {
      try {
        const orders = e?.detail?.orders ?? JSON.parse(localStorage.getItem('orders') || '[]');
        const statusMap = { ...itemStatuses };
        const statusList = [...statusItems];

        // For each order update, if any productId appears in our statusItems, update its status from order status aggregation
        // We infer status from admin order-level status by checking `OrdersUI` items' order object. Here orders have `status` at order level.
        orders.forEach((ord) => {
          const ordStatus = ord.status || 'Pending';
          (ord.items || []).forEach((it) => {
            const pid = it.productId;
            const current = statusList.find((x) => x.productId === pid && x.orderId === ord.id);
            const isFinal = (s) => s === 'Approved' || s === 'Cancelled';
            const next = isFinal(current?.status) ? current?.status : ordStatus;
            if (current) current.status = next;
            if (statusMap[pid]) statusMap[pid] = next;
          });
        });

        localStorage.setItem('statusItems', JSON.stringify(statusList));
        localStorage.setItem('itemStatuses', JSON.stringify(statusMap));
        setStatusItems(statusList);
        setItemStatuses(statusMap);
      } catch (err) {
        // ignore
      }
    };
    window.addEventListener('orders-updated', onOrdersUpdated);
    window.addEventListener('storage', reconcileFromOrders);
    window.addEventListener('status-updated', onStatusUpdated);
    // Run once on mount to reconcile any prior admin actions
    reconcileFromOrders();
    return () => {
      window.removeEventListener('orders-updated', onOrdersUpdated);
      window.removeEventListener('status-updated', onStatusUpdated);
      window.removeEventListener('storage', reconcileFromOrders);
    };
  }, []);

  const fetchCart = async () => {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");
      if (!userId) {
        setError("User ID not found. Please log in again.");
        setLoading(false);
        return;
      }
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/cart/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRows((res.data.items || []).map(x => {
        const p = x.product || {};
        return {
          ...p,
          qty: x.quantity || 1,
          title: p.name,
          brand: p.brand || "",
          category: p.category || "",
          desc: p.description || "",
          price: p.price,
          discountPrice: p.discountPrice || p.price,
          images: p.images?.map(img => img.url || img) || [p.image],
          lowStock: p.lowStock || false,
          productId: p._id || p.id,
        };
      }));
    } catch (err) {
      setRows([]);
      setError(err?.response?.data?.message || err?.message || "Error fetching cart");
      console.error("Axios error fetching cart:", err);
    } finally {
      setLoading(false);
    }
  };

  const setQty = async (productId, change) => {
    if (itemStatuses[productId] === 'Pending') return; // only lock while pending
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${import.meta.env.VITE_API_URL}/cart/add`,
        { productId, quantity: change },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchCart();
    } catch (err) {
      console.error("Error updating quantity:", err);
    }
  };

  const remove = async (productId) => {
    if (itemStatuses[productId] === 'Pending') return; // only lock while pending
    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");
      await axios.delete(`${import.meta.env.VITE_API_URL}/cart/${userId}/remove/${productId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchCart();
    } catch (err) {
      console.error("Error removing item:", err);
    }
  };

  const handleCheckout = async () => {
    try {
      if (rows.length === 0) {
        setShowEmptyDialog(true);
        return;
      }
      // Create order object
      const order = {
        id: Date.now(),
        date: new Date().toISOString(),
        items: rows.map(item => ({
          name: item.title,
          quantity: item.qty,
          price: item.discountPrice,
          productId: item.productId
        })),
        total: total
      };

      // Save order to localStorage
      const existingOrders = JSON.parse(localStorage.getItem('orders') || '[]');
      existingOrders.push(order);
      localStorage.setItem('orders', JSON.stringify(existingOrders));

      // Build status items for this checkout: ALWAYS start as Pending and link to orderId
      const createdAt = new Date().toISOString();
      const orderId = order.id;
      const newEntries = rows.map(r => ({
        orderId,
        productId: r.productId,
        title: r.title,
        qty: r.qty,
        price: r.discountPrice,
        thumbnail: r.images?.[0],
        status: 'Pending',
        createdAt,
      }));

      setStatusItems((prev) => {
        const merged = [...newEntries, ...prev];
        localStorage.setItem('statusItems', JSON.stringify(merged));
        try { window.dispatchEvent(new Event('status-updated')); } catch {}
        return merged;
      });

      // Optional quick map for UI locks if needed elsewhere (set to Pending for these items now)
      setItemStatuses((prev) => {
        const nextStatuses = { ...prev };
        newEntries.forEach(e => { nextStatuses[e.productId] = 'Pending'; });
        localStorage.setItem('itemStatuses', JSON.stringify(nextStatuses));
        return nextStatuses;
      });

      // Clear cart from state and backend
      setRows([]);
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");
      if (token && userId) {
        try {
          // Backend has remove endpoint per item; remove each
          for (const it of order.items) {
            try {
              await axios.delete(`${import.meta.env.VITE_API_URL}/cart/${userId}/remove/${it.productId}`, {
                headers: { Authorization: `Bearer ${token}` }
              });
            } catch (e) {
              // ignore individual failures to avoid blocking UX
            }
          }
        } catch (err) {
          console.error("Error clearing cart from backend:", err);
        }
      }

      // Show success toast
      setShowToast(true);
    } catch (err) {
      console.error("Error during checkout:", err);
    }
  };

  const subtotal = useMemo(
    () => rows.reduce((s, r) => s + r.discountPrice * r.qty, 0),
    [rows]
  );
  const delivery = 249;
  const total = subtotal + delivery;

  if (loading) return <p className="text-center mt-10">Loading cart...</p>;
  if (error) return (
    <div className="text-center mt-10 text-red-600">
      <p>Error: {error}</p>
      <button className="mt-4 px-4 py-2 bg-blue-500 text-white rounded" onClick={fetchCart}>Retry</button>
    </div>
  );

  return (
    <main className="bg-gradient-to-br from-blue-50 via-pink-50 to-purple-100 min-h-screen">
      <div className="flex flex-col lg:flex-row w-full px-4 lg:px-12 py-8 lg:py-16 gap-8 lg:gap-16 max-w-[1800px] mx-auto">
        {/* Products Section */}
        <section className="flex-1">
          <h2 className="text-2xl lg:text-3xl font-bold mb-8 text-indigo-700 drop-shadow">Cart</h2>
          <ul className="space-y-10">
            {rows.map((r) => {
              const discountPercent =
                Math.round(((r.price - r.discountPrice) / r.price) * 100 * 10) /
                10;
              return (
                <li
                  key={r.productId}
                  className="flex flex-col lg:flex-row gap-6 lg:gap-10 items-start border-b pb-8 bg-zinc-50 rounded-xl shadow-lg hover:shadow-2xl transition duration-300"
                >
                  {/* ------------------ Main Image Gallery -------------------- */}
                  <ImageGallery images={r.images} />

                  {/* ---------------- Product Info -------------------------- */}
                  <div className="flex-1 min-w-[220px] mt-5">
                    <h3 className="text-2xl font-bold text-indigo-800 mb-2">{r.title}</h3>
                    <div className="text-lg text-neutral-700 font-semibold mt-1">
                      Brand: <span className="text-pink-600">{r.brand}</span>
                    </div>
                    <div className="text-lg text-neutral-600 font-medium mt-1">
                      Category: <span className="text-purple-600">{r.category}</span>
                    </div>
                    <p className="text-base text-neutral-500 mt-2 mb-2">
                      {r.desc}
                    </p>
                    <div className="mt-4 text-lg flex flex-wrap gap-4 items-center">
                      <span className="line-through text-neutral-400 font-semibold">
                        {money(r.price)}
                      </span>
                      <span className="font-bold text-green-700">
                        {money(r.discountPrice)}
                      </span>
                      <span className="text-green-600 font-semibold">
                        ({discountPercent}% off)
                      </span>
                    </div>
                    {/* Cart Controls */}
                    <div className="flex items-center gap-2 mt-6">
                      <button
                        onClick={() => remove(r.productId)}
                      className={`w-10 h-10 rounded-full flex justify-center items-center transition shadow ${itemStatuses[r.productId] === 'Pending' ? 'bg-red-100/50 text-red-300 cursor-not-allowed' : 'bg-red-100 text-red-600 hover:bg-red-200'}`}
                        aria-label="Remove item"
                      >
                        <span className="text-xl">🗑️</span>
                      </button>
                      <button
                        onClick={() => setQty(r.productId, -1)}
                      disabled={itemStatuses[r.productId] === 'Pending'}
                      className={`w-10 h-10 rounded-full text-white text-xl flex items-center justify-center transition shadow ${itemStatuses[r.productId] === 'Pending' ? 'bg-indigo-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                        aria-label="Decrease quantity"
                      >
                        –
                      </button>
                      <input
                        type="number"
                        min={1}
                        max={9}
                        value={r.qty}
                        readOnly
                        className="w-12 h-10 text-center rounded-md border border-indigo-300 text-lg font-bold bg-indigo-50 text-indigo-900 shadow"
                        aria-label="Quantity"
                      />
                      <button
                        onClick={() => setQty(r.productId, 1)}
                      disabled={itemStatuses[r.productId] === 'Pending'}
                      className={`w-10 h-10 rounded-full text-white text-xl flex items-center justify-center transition shadow ${itemStatuses[r.productId] === 'Pending' ? 'bg-indigo-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    {/* Low Stock Alert */}
                    {r.lowStock && (
                      <div className="flex items-center gap-2 mt-4 text-yellow-600 text-base">
                        <span className="text-xl">⏰</span>
                        Just a few left. Order soon.
                      </div>
                    )}
                  </div>
                  {/* Product Price */}
                  <div className="flex-shrink-0 text-right mt-4 p-5 lg:mt-0">
                    <div className="font-bold text-xl lg:text-2xl mb-1 text-pink-700">
                      MRP: {money(r.price)}
                    </div>
                  </div>
                </li>
              );
            })}
            {rows.length === 0 && (
              <li className="py-16">
                <div className="mx-auto max-w-xl text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white shadow ring-1 ring-indigo-100 text-indigo-600 mb-4">🛍️</div>
                  <h4 className="text-2xl font-bold text-indigo-800">Your cart is empty</h4>
                  <p className="text-neutral-600 mt-2">add items to continue.</p>
                  <div className="mt-6">
                    <a href="/shop" className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 bg-indigo-600 text-white font-semibold shadow hover:bg-indigo-700 transition">
                      Go to Shop
                      <span>→</span>
                    </a>
                  </div>
                </div>
              </li>
            )}
          </ul>
        </section>
        {/* Billing / Summary Section */}
        <aside className="w-full lg:max-w-md">
          <div className="bg-white rounded-xl border shadow-xl px-8 py-8 sticky top-12">
            <h3 className="text-3xl font-bold mb-8 text-indigo-700">Summary</h3>
            <div className="flex items-center justify-between text-lg mb-5">
              <span>Subtotal</span>
              <span>{money(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-lg mb-5">
              <span>
                Estimated Delivery &amp; Handling
                <span
                  className="inline-block ml-1 text-neutral-400 text-sm align-middle cursor-pointer"
                  title="Delivery cost may vary"
                >
                  ?
                </span>
              </span>
              <span>{money(delivery)}</span>
            </div>
            <hr className="my-5" />
            <div className="flex items-center justify-between text-3xl font-bold mb-8 text-pink-700">
              <span>Total</span>
              <span>{money(total)}</span>
            </div>
            <div className="space-y-6 mt-4">
              <button 
                onClick={handleCheckout}
                disabled={rows.length === 0}
                className="w-full h-14 rounded-full bg-indigo-600 text-white font-bold text-xl hover:bg-indigo-700 transition shadow disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Checkout
              </button>
            </div>
          </div>
          {/* Status list card */}
          <div className="mt-6 rounded-2xl border border-indigo-100 bg-gradient-to-b from-white to-indigo-50/40 shadow-md px-6 py-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-700">⏱</span>
                <h4 className="text-xl font-bold text-indigo-800">Status</h4>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-indigo-700 bg-indigo-50 rounded-full px-3 py-1 border border-indigo-100">{statusItems.length} item{statusItems.length !== 1 ? 's' : ''}</span>
                {statusItems.length > 0 && (
                  <button
                    onClick={() => {
                      localStorage.removeItem('statusItems');
                      setStatusItems([]);
                    }}
                    className="text-xs px-3 py-1 rounded-full bg-red-50 text-red-700 border border-red-100 hover:bg-red-100 transition"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
            {statusItems.length === 0 ? (
              <div className="flex items-center gap-3 text-neutral-500 bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-4">
                <span>🛒</span>
                <p>No recent items. Checkout to see statuses here.</p>
              </div>
            ) : (
              <ul className="divide-y divide-indigo-100">
                {statusItems.map((s) => {
                  const badge = s.status === 'Approved'
                    ? 'bg-green-100 text-green-800'
                    : s.status === 'Cancelled'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800';
                  return (
                    <li key={`${s.productId}-${s.createdAt}`} className="py-3 flex items-center gap-3 hover:bg-white/60 rounded-lg px-2 transition">
                      <img src={s.thumbnail} alt="thumb" className="w-12 h-12 rounded-md object-cover ring-1 ring-indigo-100" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-neutral-800 truncate">{s.title}</p>
                        <p className="text-xs text-neutral-500">Qty {s.qty} • {new Date(s.createdAt).toLocaleString()}</p>
                      </div>
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full mr-2 ${badge}`}>{s.status}</span>
                      <span className="text-sm font-bold text-green-700">{money(s.price * s.qty)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </aside>
      </div>
      {showToast && (
        <Toast
          message="CheckOut successfully Order Placed"
          type="success"
          duration={3000}
          onClose={() => setShowToast(false)}
        />
      )}
      {showEmptyDialog && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowEmptyDialog(false)} />
          <div className="relative z-10 bg-white rounded-xl shadow-2xl w-[90%] max-w-md p-6">
            <h5 className="text-xl font-bold text-neutral-800 mb-2">Your cart is empty</h5>
            <p className="text-neutral-600 mb-6">Add some products to your cart before checking out.</p>
            <div className="flex justify-end gap-3">
              <button className="px-4 py-2 rounded-lg bg-neutral-100 hover:bg-neutral-200" onClick={() => setShowEmptyDialog(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
