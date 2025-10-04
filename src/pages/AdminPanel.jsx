// AdminPanel.jsx
import { useState, useEffect, useRef } from "react";

import { useNavigate } from "react-router-dom";
import axios from "axios";

const TABS = ["Dashboard", "Users", "Products", "Orders"];

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await axios.post(
        `${import.meta.env.VITE_API_URL}/owners/logout`,
        {},
        { withCredentials: true }
      );
    } catch (error) {
      console.error("Logout API error:", error);
    }
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="bg-gray-100 h-screen flex font-sans">
      {/* Sidebar */}
      <aside className="bg-white w-64 shadow-xl rounded-r-3xl flex flex-col p-7 h-full sticky top-0">
        <div className="font-bold mb-8 flex items-center gap-2">
          <img src="/images/HATROX_NAME_noBG.png" alt="HATROX" className="h-8" />
        </div>

        {/* Navigation */}
        <nav className="flex flex-col space-y-2 mb-8">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-2 px-4 rounded-lg font-medium text-left w-full ${tab === activeTab
                ? "bg-indigo-100 text-indigo-700"
                : "text-gray-700 hover:bg-gray-100"
                }`}
            >
              {tab}
            </button>
          ))}
        </nav>

        <div className="p-4 mt-auto">
          <button onClick={handleLogout}
            className="w-full py-2 rounded-lg font-medium text-red-700 bg-red-100 hover:bg-red-200">
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-10 max-w-[1500px] mx-auto">
        {activeTab === "Dashboard" && <DashboardUI />}
        {activeTab === "Users" && <UsersUI />}
        {activeTab === "Products" && <ProductsUI setActiveTab={setActiveTab} setSelectedProduct={setSelectedProduct} />}
        {activeTab === "Orders" && <OrdersUI />}
        {activeTab === "addProduct" && (
          <div className="h-full">
            <AddProductUI
              onClose={() => setActiveTab("Products")}
            />
          </div>
        )}
        {activeTab === "updateProduct" && (
          <div className="h-full">
            <UpdateProductUI
              product={selectedProduct} // ✅ pass product
              onClose={() => setActiveTab("Products")}
            />
          </div>
        )}
      </main>
    </div>
  );
}

function AddProductUI({ onClose }) {
  const nameRef = useRef(null);
  const [nameError, setNameError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    images: [], // ✅ default empty
    price: "",
    discountPrice: "",
    discountPercent: "",
    category: "",
    brand: "",
    isTopDeal: false,
    bgcolor: "#ffffff",
    textcolor: "#000000",
    pannelcolor: "#f5f5f5",
  });

  const [previews, setPreviews] = useState([]); // ✅ default empty

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    // clear name error when user edits name
    if (name === "name") {
      setNameError(false);
      setErrorMessage("");
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Handle image selection and preview
  const handleImageChange = (index, file) => {
    let newImages = [...formData.images];
    let newPreviews = [...previews];

    if (file) {
      newImages[index] = file;
      newPreviews[index] = URL.createObjectURL(file);
    } else {
      // agar delete karna ho
      newImages.splice(index, 1);
      newPreviews.splice(index, 1);
    }

    setFormData((prev) => ({ ...prev, images: newImages }));
    setPreviews(newPreviews);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    data.append("name", formData.name);
    data.append("description", formData.description);
    data.append("price", formData.price);
    data.append("discountPrice", formData.discountPrice);
    data.append("discountPercent", formData.discountPercent);
    data.append("category", formData.category);
    data.append("brand", formData.brand);
    data.append("isTopDeal", formData.isTopDeal ? "true" : "false");
    data.append("bgcolor", formData.bgcolor);
    data.append("textcolor", formData.textcolor);
    data.append("pannelcolor", formData.pannelcolor);

    formData.images.forEach((file) => {
      if (file) {
        data.append("images", file);
      }
    });

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/products/create`,
        data,
        {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true, // ensures cookies (HttpOnly JWT) are sent
        }
      );

      alert("Product created successfully!");
    } catch (error) {
      // Duplicate name handling (409 from backend)
      if (error.response?.status === 409) {
        const msg = error.response.data?.message || "This product is alredy exist";
        setErrorMessage(msg);
        setNameError(true);
        // focus the name input
        nameRef.current?.focus();
        return;
      }

      // Unexpected error - log and notify
      console.error(error.response?.data || error);
      alert("Failed to create product.");
    }
  };

  // Auto-dismiss duplicate-name banner after a few seconds
  useEffect(() => {
    if (!nameError) return;
    const t = setTimeout(() => {
      setNameError(false);
      setErrorMessage("");
    }, 3500);
    return () => clearTimeout(t);
  }, [nameError]);

  return (
    <div className="w-full min-h-screen relative">
      {/* Top-center notification for duplicate name */}
      {nameError && (
        <div className="fixed bottom-6 right-6 z-50">
          <div className="bg-red-600 text-white px-4 py-2 rounded-md shadow">This product already exists.</div>
        </div>
      )}
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-8">Create Product</h2>
        <button
          type="button"
          onClick={onClose}
          className="px-6 py-2 bg-gray-300 text-gray-800 font-semibold rounded-lg shadow hover:bg-gray-400 transition"
        >
          Cancel
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-md rounded-2xl p-8 w-full max-w-6xl mx-auto space-y-8"
      >
        {/* Product Info */}
        <div className="grid grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Name</label>
            <input
              ref={nameRef}
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`mt-1 w-full p-2 border rounded-lg ${nameError ? 'border-red-500 ring-2 ring-red-300' : ''}`}
              aria-invalid={nameError}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Brand</label>
            <input
              type="text"
              name="brand"
              value={formData.brand}
              onChange={handleChange}
              className="mt-1 w-full p-2 border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Category</label>
            <input
              type="text"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="mt-1 w-full p-2 border rounded-lg"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="3"
            className="mt-1 w-full p-3 border rounded-lg resize-none"
          />
        </div>

        {/* Images */}
        <div>
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Images</h3>
          <div className="flex gap-6 flex-wrap">
            {previews.map((preview, index) => (
              <div key={index} className="flex flex-col items-center">
                <div className="relative w-44 h-44 bg-gray-50 rounded-xl flex items-center justify-center border shadow-sm hover:shadow-md transition">
                  <img
                    src={preview}
                    alt={`Product ${index + 1}`}
                    className="w-full h-full object-cover rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={() => handleImageChange(index, null)}
                    className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full shadow hover:bg-red-600"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}

            {/* + Box (only show if < 5 images) */}
            {previews.length < 5 && (
              <div className="flex flex-col items-center">
                <div className="relative w-44 h-44 bg-gray-50 rounded-xl flex items-center justify-center border shadow-sm hover:shadow-md transition">
                  <label className="flex flex-col items-center justify-center cursor-pointer w-full h-full">
                    <span className="text-5xl text-gray-400">+</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        handleImageChange(previews.length, e.target.files[0])
                      }
                      className="hidden"
                      required={previews.length === 0} // first image required
                    />
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Pricing */}
        <div className="grid grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Price</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              className="mt-1 w-full border rounded-lg p-2 no-spinner"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Discount Price</label>
            <input
              type="number"
              name="discountPrice"
              value={formData.discountPrice}
              onChange={handleChange}
              className="mt-1 w-full border rounded-lg p-2 no-spinner"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Discount %</label>
            <input
              type="number"
              name="discountPercent"
              value={formData.discountPercent}
              onChange={handleChange}
              className="mt-1 w-full border rounded-lg p-2 no-spinner"
            />
          </div>
        </div>

        {/* Colors */}
        <div className="grid grid-cols-3 gap-6">
          {[
            { label: "Background", name: "bgcolor" },
            { label: "Text", name: "textcolor" },
            { label: "Panel", name: "pannelcolor" },
          ].map((color) => (
            <div key={color.name}>
              <label className="block text-sm font-medium text-gray-700">{color.label} Color</label>
              <div className="flex items-center mt-1">
                <span className="px-2 py-2 bg-gray-100 rounded-l-lg border border-gray-300 border-r-0 font-mono text-gray-500 select-none">
                  #
                </span>
                <input
                  type="text"
                  name={color.name}
                  value={formData[color.name].replace(/^#/, "")}
                  onChange={(e) => {
                    let value = e.target.value.replace(/[^a-fA-F0-9]/g, "");
                    setFormData((prev) => ({
                      ...prev,
                      [color.name]: "#" + value,
                    }));
                  }}
                  className="flex-1 border border-gray-300 rounded-none p-2 font-mono focus:outline-none focus:border-gray-300"
                  maxLength={6}
                  placeholder="ffffff"
                />
                <input
                  type="color"
                  name={color.name}
                  value={formData[color.name]}
                  onChange={handleChange}
                  className="h-10 w-10 border border-gray-300 rounded-r-lg ml-1 cursor-pointer"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Top Deal */}
        <div>
          <label className="inline-flex items-center space-x-2 text-sm text-gray-700">
            <input
              type="checkbox"
              name="isTopDeal"
              checked={formData.isTopDeal}
              onChange={handleChange}
              className="rounded"
            />
            <span>Is Top Deal</span>
          </label>
        </div>

        {/* Submit Button */}
        <div className="pt-4">
          <button
            type="submit"
            className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow hover:bg-indigo-700 transition"
          >
            Save Product
          </button>
        </div>
      </form>

      {/* CSS Fixes */}
      <style>{`
        /* Remove number input spinners */
        input[type=number]::-webkit-outer-spin-button,
        input[type=number]::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input[type=number] {
          -moz-appearance: textfield;
        }
      `}</style>
    </div>
  );
}

function UpdateProductUI({ product, onClose }) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    images: [], // Will contain both existing images (objects) and new files
    price: "",
    discountPrice: "",
    discountPercent: "",
    category: "",
    brand: "",
    isTopDeal: false,
    bgcolor: "#ffffff",
    textcolor: "#000000",
    pannelcolor: "#f5f5f5",
  });

  const [previews, setPreviews] = useState([]);
  const [removedImages, setRemovedImages] = useState([]);
  const nameRef = useRef(null);
  const [nameError, setNameError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // 🔹 Load existing product data
  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || "",
        description: product.description || "",
        images: product.images || [],
        price: product.price || "",
        discountPrice: product.discountPrice || "",
        discountPercent: product.discountPercent || "",
        category: product.category || "",
        brand: product.brand || "",
        isTopDeal: product.isTopDeal || false,
        bgcolor: product.bgcolor || "#ffffff",
        textcolor: product.textcolor || "#000000",
        pannelcolor: product.pannelcolor || "#f5f5f5",
      });

      // Create preview URLs for existing images
      const previewUrls = (product.images || []).map((img) =>
        typeof img === "string" ? img : img.url
      );
      setPreviews(previewUrls);
    }
  }, [product]);

  // 🔹 Handle input change
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === "name") {
      setNameError(false);
      setErrorMessage("");
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // 🔹 Handle image selection and preview - Updated to match AddProductUI
  const handleImageChange = (index, file) => {
    let newImages = [...formData.images];
    let newPreviews = [...previews];

    if (file) {
      // Add or replace with new file
      newImages[index] = file;
      newPreviews[index] = URL.createObjectURL(file);
    } else {
      // Remove image - track if it was an existing image
      const removed = formData.images[index];
      if (removed && removed.public_id) {
        setRemovedImages((prev) => [...prev, removed.public_id]);
      }
      newImages.splice(index, 1);
      newPreviews.splice(index, 1);
    }

    setFormData((prev) => ({ ...prev, images: newImages }));
    setPreviews(newPreviews);
  };

  // 🔹 Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    data.append("name", formData.name);
    data.append("description", formData.description);
    data.append("price", formData.price);
    data.append("discountPrice", formData.discountPrice);
    data.append("discountPercent", formData.discountPercent);
    data.append("category", formData.category);
    data.append("brand", formData.brand);
    data.append("isTopDeal", formData.isTopDeal ? "true" : "false");
    data.append("bgcolor", formData.bgcolor);
    data.append("textcolor", formData.textcolor);
    data.append("pannelcolor", formData.pannelcolor);

    // ✅ Append only new files (not existing image objects)
    formData.images.forEach((file) => {
      if (file instanceof File) {
        data.append("images", file);
      }
    });

    // ✅ Send removed image public_ids
    if (removedImages.length > 0) {
      data.append("removedImages", JSON.stringify(removedImages));
    }

    try {
      await axios.put(
        `${import.meta.env.VITE_API_URL}/products/update/${product._id}`,
        data,
        {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true,
        }
      );

      alert("✅ Product updated successfully!");
      onClose();
    } catch (error) {
      if (error.response?.status === 409) {
        const msg = error.response.data?.message || "This product is alredy exist";
        setErrorMessage(msg);
        setNameError(true);
        nameRef.current?.focus();
        return;
      }

      console.error(error.response?.data || error);
      alert("❌ Failed to update product.");
    }
  };

  return (
    <div className="w-full min-h-screen relative">
      {/* Top-center notification for duplicate name */}
      {nameError && (
        <div className="fixed bottom-6 right-6 z-50">
          <div className="bg-red-600 text-white px-4 py-2 rounded-md shadow">This product already exists.</div>
        </div>
      )}
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-8">Update Product</h2>
        <button
          type="button"
          onClick={onClose}
          className="px-6 py-2 bg-gray-300 text-gray-800 font-semibold rounded-lg shadow hover:bg-gray-400 transition"
        >
          Cancel
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-md rounded-2xl p-8 w-full max-w-6xl mx-auto space-y-8"
      >
        {/* Product Info */}
        <div className="grid grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Name</label>
            <input
              ref={nameRef}
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`mt-1 w-full p-2 border rounded-lg ${nameError ? 'border-red-500 ring-2 ring-red-300' : ''}`}
              aria-invalid={nameError}
              required
            />
            {/* inline name error removed; top-center banner shows duplicate message */}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Brand</label>
            <input
              type="text"
              name="brand"
              value={formData.brand}
              onChange={handleChange}
              className="mt-1 w-full p-2 border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Category</label>
            <input
              type="text"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="mt-1 w-full p-2 border rounded-lg"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="3"
            className="mt-1 w-full p-3 border rounded-lg resize-none"
          />
        </div>

        {/* Images - Updated to match AddProductUI */}
        <div>
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Images</h3>
          <div className="flex gap-6 flex-wrap">
            {previews.map((preview, index) => (
              <div key={index} className="flex flex-col items-center">
                <div className="relative w-44 h-44 bg-gray-50 rounded-xl flex items-center justify-center border shadow-sm hover:shadow-md transition">
                  <img
                    src={preview}
                    alt={`Product ${index + 1}`}
                    className="w-full h-full object-cover rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={() => handleImageChange(index, null)}
                    className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full shadow hover:bg-red-600"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}

            {/* + Box (only show if < 5 images) */}
            {previews.length < 5 && (
              <div className="flex flex-col items-center">
                <div className="relative w-44 h-44 bg-gray-50 rounded-xl flex items-center justify-center border shadow-sm hover:shadow-md transition">
                  <label className="flex flex-col items-center justify-center cursor-pointer w-full h-full">
                    <span className="text-5xl text-gray-400">+</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        handleImageChange(previews.length, e.target.files[0])
                      }
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Pricing */}
        <div className="grid grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Price</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              className="mt-1 w-full border rounded-lg p-2 no-spinner"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Discount Price</label>
            <input
              type="number"
              name="discountPrice"
              value={formData.discountPrice}
              onChange={handleChange}
              className="mt-1 w-full border rounded-lg p-2 no-spinner"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Discount %</label>
            <input
              type="number"
              name="discountPercent"
              value={formData.discountPercent}
              onChange={handleChange}
              className="mt-1 w-full border rounded-lg p-2 no-spinner"
            />
          </div>
        </div>

        {/* Colors */}
        <div className="grid grid-cols-3 gap-6">
          {[
            { label: "Background", name: "bgcolor" },
            { label: "Text", name: "textcolor" },
            { label: "Panel", name: "pannelcolor" },
          ].map((color) => (
            <div key={color.name}>
              <label className="block text-sm font-medium text-gray-700">{color.label} Color</label>
              <div className="flex items-center mt-1">
                <span className="px-2 py-2 bg-gray-100 rounded-l-lg border border-gray-300 border-r-0 font-mono text-gray-500 select-none">
                  #
                </span>
                <input
                  type="text"
                  name={color.name}
                  value={formData[color.name].replace(/^#/, "")}
                  onChange={(e) => {
                    let value = e.target.value.replace(/[^a-fA-F0-9]/g, "");
                    setFormData((prev) => ({
                      ...prev,
                      [color.name]: "#" + value,
                    }));
                  }}
                  className="flex-1 border border-gray-300 rounded-none p-2 font-mono focus:outline-none focus:border-gray-300"
                  maxLength={6}
                  placeholder="ffffff"
                />
                <input
                  type="color"
                  name={color.name}
                  value={formData[color.name]}
                  onChange={handleChange}
                  className="h-10 w-10 border border-gray-300 rounded-r-lg ml-1 cursor-pointer"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Top Deal */}
        <div>
          <label className="inline-flex items-center space-x-2 text-sm text-gray-700">
            <input
              type="checkbox"
              name="isTopDeal"
              checked={formData.isTopDeal}
              onChange={handleChange}
              className="rounded"
            />
            <span>Is Top Deal</span>
          </label>
        </div>

        {/* Submit Button */}
        <div className="pt-4">
          <button
            type="submit"
            className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow hover:bg-indigo-700 transition"
          >
            Update Product
          </button>
        </div>
      </form>

      {/* CSS Fixes */}
      <style>{`
        /* Remove number input spinners */
        input[type=number]::-webkit-outer-spin-button,
        input[type=number]::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input[type=number] {
          -moz-appearance: textfield;
        }
      `}</style>
    </div>
  );
}


/* ---------------- Dashboard ---------------- */
function DashboardUI() {
  return (
    <>
      <h1 className="text-2xl font-bold mb-8">Analytics</h1>



      {/* Recently Payments */}
  <div className="gap-4 mb-8 grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        {[
          {
            id: 1,
            name: "Emma Ryan Jr.",
            date: "Mar 9, 2023",
            amount: 4823,
            avatar: "https://randomuser.me/api/portraits/women/58.jpg",
            status: "Done",
          },
          {
            id: 1,
            name: "Emma Ryan Jr.",
            date: "Mar 9, 2023",
            amount: 4823,
            avatar: "https://randomuser.me/api/portraits/women/58.jpg",
            status: "Done",
          },
          {
            id: 1,
            name: "Emma Ryan Jr.",
            date: "Mar 9, 2023",
            amount: 4823,
            avatar: "https://randomuser.me/api/portraits/women/58.jpg",
            status: "Done",
          },
          {
            id: 1,
            name: "Emma Ryan Jr.",
            date: "Mar 9, 2023",
            amount: 4823,
            avatar: "https://randomuser.me/api/portraits/women/58.jpg",
            status: "Done",
          },
          {
            id: 2,
            name: "Justin Weber",
            date: "Mar 2, 2023",
            amount: 3937,
            avatar: "https://randomuser.me/api/portraits/men/41.jpg",
            status: "Pending",
          },
          {
            id: 2,
            name: "Justin Weber",
            date: "Mar 2, 2023",
            amount: 3937,
            avatar: "https://randomuser.me/api/portraits/men/41.jpg",
            status: "Pending",
          },
          {
            id: 2,
            name: "Justin Weber",
            date: "Mar 2, 2023",
            amount: 3937,
            avatar: "https://randomuser.me/api/portraits/men/41.jpg",
            status: "Pending",
          },
          {
            id: 2,
            name: "Justin Weber",
            date: "Mar 2, 2023",
            amount: 3937,
            avatar: "https://randomuser.me/api/portraits/men/41.jpg",
            status: "Pending",
          },
          {
            id: 2,
            name: "Justin Weber",
            date: "Mar 2, 2023",
            amount: 3937,
            avatar: "https://randomuser.me/api/portraits/men/41.jpg",
            status: "Pending",
          },
          {
            id: 2,
            name: "Justin Weber",
            date: "Mar 2, 2023",
            amount: 3937,
            avatar: "https://randomuser.me/api/portraits/men/41.jpg",
            status: "Pending",
          },
          {
            id: 2,
            name: "Justin Weber",
            date: "Mar 2, 2023",
            amount: 3937,
            avatar: "https://randomuser.me/api/portraits/men/41.jpg",
            status: "Pending",
          },
        ].map((payment, idx) => (
          <div
            key={`payment-${idx}`}
            className="bg-white rounded-xl shadow p-3 flex items-center min-w-[250px]"
          >
            <img
              src={payment.avatar}
              className="w-6 h-6 rounded-full mr-2 border"
              alt=""
            />
            <div className="flex-1">
              <div className="font-medium text-sm">{payment.name}</div>
              <div className="text-[10px] text-gray-500">{payment.date}</div>
            </div>
            <div className="font-semibold text-gray-700 ml-2 text-sm">
              ${payment.amount}
            </div>
            <span
              className={`ml-3 px-1.5 py-0.5 rounded text-[10px] font-semibold ${payment.status === "Done"
                ? "bg-green-100 text-green-700"
                : "bg-yellow-100 text-yellow-700"
                }`}
            >
              {payment.status}
            </span>
          </div>

        ))}
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <div className="flex justify-between items-center mb-3">
          <div className="text-lg font-bold">Transactions</div>
          <input
            type="text"
            className="bg-gray-100 rounded px-4 py-1 text-sm ml-3"
            placeholder="Search"
          />
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-gray-500">
              <th className="text-left py-2">Receiver</th>
              <th>Type</th>
              <th>Status</th>
              <th>Date</th>
              <th>Amount</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {[
              {
                id: 1,
                name: "Emma Ryan Jr.",
                type: "Salary",
                status: "Pending",
                date: "Feb 19th, 2023",
                amount: 3892,
                avatar: "https://randomuser.me/api/portraits/women/58.jpg",
              },
              {
                id: 2,
                name: "Adrian Daren",
                type: "Bonus",
                status: "Done",
                date: "Feb 18th, 2023",
                amount: 1073,
                avatar: "https://randomuser.me/api/portraits/men/43.jpg",
              },
              {
                id: 3,
                name: "Roxanne Hills",
                type: "Salary",
                status: "Done",
                date: "Apr 16th, 2023",
                amount: 2790,
                avatar: "https://randomuser.me/api/portraits/women/44.jpg",
              },
            ].map((t) => (
              <tr key={t.id} className="border-t">
                <td className="flex items-center py-2">
                  <input type="checkbox" className="mr-3" />
                  <img
                    src={t.avatar}
                    className="w-8 h-8 rounded-full mr-2 border"
                    alt=""
                  />
                  <div className="font-semibold">{t.name}</div>
                </td>
                <td>{t.type}</td>
                <td>
                  <span
                    className={`px-3 py-1 rounded font-bold text-xs ${t.status === "Done"
                      ? "bg-green-100 text-green-700"
                      : "bg-yellow-100 text-yellow-700"
                      }`}
                  >
                    {t.status}
                  </span>
                </td>
                <td>{t.date}</td>
                <td className="font-semibold">${t.amount}</td>
                <td>
                  <button className="px-2 py-1 bg-gray-100 rounded font-medium text-gray-600">
                    Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/* ---------------- Users ---------------- */
function UsersUI() {
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [deleteUserId, setDeleteUserId] = useState(null); // जिस user को delete करना है
  const [showConfirm, setShowConfirm] = useState(false); // popup toggle

  // 🔹 Fetch users from API
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.post(
          `${import.meta.env.VITE_API_URL}/auth/users`,
          {},
          { withCredentials: true }
        );
        setUsers(res.data);
      } catch (err) {
        console.error("Error fetching users:", err);
      }
    };
    fetchUsers();
  }, []);

  // 🔹 Open confirmation modal
  const confirmDelete = (userId) => {
    setDeleteUserId(userId);
    setShowConfirm(true);
  };

  // 🔹 Handle delete
  const handleDelete = async () => {
    if (!deleteUserId) return;

    try {
      await axios.delete(
        `${import.meta.env.VITE_API_URL}/auth/delete/${deleteUserId}`,
        { withCredentials: true }
      );
      setUsers((prev) => prev.filter((u) => u._id !== deleteUserId));
      setShowConfirm(false);
      setDeleteUserId(null);
    } catch (err) {
      console.error("Error deleting user:", err);
      alert("Failed to delete user.");
    }
  };

  // 🔹 Search filter
  const filtered = users.filter(
    (u) =>
      u.fullname.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <h1 className="text-2xl font-bold mb-8">Users</h1>

      {/* Search */}
      <div className="mb-4 flex justify-between items-center">
        <input
          type="text"
          placeholder="Search users..."
          className="bg-gray-100 rounded px-4 py-2 text-sm w-64"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <table className="w-full bg-white rounded-xl shadow">
        <thead>
          <tr className="text-gray-500 text-sm">
            <th className="p-3 text-left">Fullname</th>
            <th className="p-3">Email</th>
            <th className="p-3">Contact</th>
            <th className="p-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.length > 0 ? (
            filtered.map((u) => (
              <tr key={u._id} className="border-t text-center">
                <td className="flex items-center py-2 pl-2">
                  <img
                    src={
                      u.picture ||
                      "https://randomuser.me/api/portraits/men/75.jpg"
                    }
                    className="w-8 h-8 ml-3 rounded-full mr-1 border"
                    alt="avatar"
                  />
                  <div className="p-3 text-center">{u.fullname}</div>
                </td>
                <td className="p-3">{u.email}</td>
                <td className="p-3">
                  {u.contact ||
                    Math.floor(9000000000 + Math.random() * 1000000000)}
                </td>
                <td className="p-3 space-x-3">
                  <button
                    onClick={() => confirmDelete(u._id)}
                    className="text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" className="p-4 text-center text-gray-500">
                No users found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* 🔹 Custom Delete Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-lg shadow-lg p-6 w-96 text-center">
            <h2 className="text-lg font-bold mb-4">Confirm Delete</h2>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this user?
            </p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}


/* ---------------- Products ---------------- */
function ProductsUI({ setActiveTab, setSelectedProduct }) {
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [confirmDelete, setConfirmDelete] = useState(null);

  // 🔹 Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/products`, {
          withCredentials: true, // cookies send
        });
        setProducts(res.data);

      } catch (err) {
        console.error("Error fetching products:", err);
      }
    };
    fetchProducts();
  }, []);

  // 🔹 Delete Product API
  const handleDelete = async (id) => {
    try {
      await axios.delete(
        `${import.meta.env.VITE_API_URL}/products/delete/${id}`,
        { withCredentials: true } // send cookies for JWT
      );
      setProducts((prev) => prev.filter((p) => p._id !== id));
      setConfirmDelete(null);
    } catch (err) {
      console.error("Delete failed:", err.response?.data || err.message);
      alert(err.response?.data?.message || "Delete failed!");
    }
  };

  // 🔹 Search filter
  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.brand.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <h1 className="text-2xl font-bold mb-8">Products</h1>
      <div className="mb-4 flex justify-between items-center">
        <input
          type="text"
          placeholder="Search products..."
          className="bg-gray-100 rounded px-4 py-2 text-sm w-64"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          onClick={() => setActiveTab("addProduct")}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg"
        >
          Add Product
        </button>
      </div>

      {/* Products Table */}
      <table className="w-full bg-white rounded-xl shadow">
        <thead>
          <tr className="text-gray-500 text-sm text-left">
            <th className="p-3">Name</th>
            <th className="p-3">Brand</th>
            <th className="p-3">Discount %</th>
            <th className="pr-20 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.length > 0 ? (
            filtered.map((p) => (
              <tr key={p._id} className="border-t text-left">
                <td className="p-3">{p.name}</td>
                <td className="p-3">{p.brand}</td>
                <td className="p-3">{p.discountPercent}</td>
                <td className="pr-16 space-x-3 text-right">
                  <button
                    onClick={() => {
                      setSelectedProduct(p);   // ✅ product save
                      setActiveTab("updateProduct"); // ✅ tab switch
                    }}
                    className="text-blue-600"
                  >
                    Edit
                  </button>

                  <button
                    className="text-red-600"
                    onClick={() => setConfirmDelete(p)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" className="p-4 text-center text-gray-500">
                No products found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* 🔹 Custom Confirm Delete Popup */}
      {confirmDelete && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl w-96 text-center">
            <h2 className="text-lg font-semibold mb-4">Confirm Delete</h2>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete{" "}
              <span className="font-bold">{confirmDelete.name}</span>?
            </p>
            <div className="flex justify-center gap-4">
              <button
                className="px-4 py-2 bg-gray-300 rounded-lg"
                onClick={() => setConfirmDelete(null)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 bg-red-600 text-white rounded-lg"
                onClick={() => handleDelete(confirmDelete._id)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}


/* ---------------- Orders ---------------- */
function OrdersUI() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState('Pending');

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = () => {
    try {
      setLoading(true);
      setError('');
      
      const storedOrders = localStorage.getItem('orders');
      if (storedOrders) {
        const parsedOrders = JSON.parse(storedOrders);
        // Ensure each order has a status; default to "Pending"
        const withStatus = parsedOrders.map((o) => ({
          ...o,
          status: o.status || 'Pending',
        }));
        // Sort orders by date (newest first)
        const sortedOrders = withStatus.sort((a, b) => new Date(b.date) - new Date(a.date));
        setOrders(sortedOrders);
      } else {
        setOrders([]);
      }
    } catch (err) {
      setError('Failed to load orders from storage');
      console.error('Error loading orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const persistOrders = (next) => {
    setOrders(next);
    try {
      localStorage.setItem('orders', JSON.stringify(next));
      // notify other parts of app (e.g., Cart page) to sync statuses
      try {
        window.dispatchEvent(new CustomEvent('orders-updated', { detail: { orders: next } }));
      } catch {}
    } catch {}
  };

  const updateOrderStatus = (orderId, newStatus) => {
    const next = orders.map((o) => {
      if (o.id !== orderId) return o;
      // Once cancelled, do not allow changing back
      if (o.status === 'Cancelled') return o;
      // Once approved, do not allow changing to any other status
      if (o.status === 'Approved') return o;
      return { ...o, status: newStatus };
    });
    persistOrders(next);
  };

  const approveOrder = (orderId) => updateOrderStatus(orderId, 'Approved');
  const cancelOrder = (orderId) => updateOrderStatus(orderId, 'Cancelled');

  const clearAllOrders = () => {
    if (window.confirm('Are you sure you want to clear all orders? This action cannot be undone.')) {
      localStorage.removeItem('orders');
      setOrders([]);
    }
  };

  const exportOrders = () => {
    try {
      const dataStr = JSON.stringify(orders, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `orders-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error exporting orders:', err);
    }
  };

  const filtered = orders.filter((order) => {
    const searchTerm = search.toLowerCase();
    const matchesSearch = (
      order.id.toString().includes(searchTerm) ||
      order.date.toLowerCase().includes(searchTerm) ||
      order.items.some(item => 
        item.name.toLowerCase().includes(searchTerm)
      ) ||
      order.total.toString().includes(searchTerm)
    );
    const matchesStatus = (order.status || 'Pending') === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
        <p className="text-lg text-gray-600">Loading orders...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 text-6xl mb-4">⚠️</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Error Loading Orders</h2>
        <p className="text-gray-600 mb-4">{error}</p>
        <button
          onClick={loadOrders}
          className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <>
      <h1 className="text-2xl font-bold mb-8">Orders</h1>
      
      {/* Stats Cards */}
      {orders.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100 text-blue-600">
                <span className="text-2xl">📦</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">{orders.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100 text-green-600">
                <span className="text-2xl">💰</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">
                  {orders.reduce((sum, order) => sum + order.total, 0).toLocaleString("en-IN", {
                    style: "currency",
                    currency: "INR",
                    minimumFractionDigits: 0,
                  })}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-purple-100 text-purple-600">
                <span className="text-2xl">📊</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg Order Value</p>
                <p className="text-2xl font-bold text-gray-900">
                  {orders.length > 0 
                    ? (orders.reduce((sum, order) => sum + order.total, 0) / orders.length).toLocaleString("en-IN", {
                        style: "currency",
                        currency: "INR",
                        minimumFractionDigits: 0,
                      })
                    : '₹0'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search and Actions */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex gap-3 items-center">
          {/* Search */}
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-400">🔎</span>
            <input
              type="text"
              placeholder="Search orders..."
              className="bg-white border border-gray-200 rounded-full pl-10 pr-4 py-2 text-sm w-80 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder:text-gray-400"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Status filter */}
          <div className="bg-white border border-gray-200 rounded-full px-3 py-1.5 shadow-sm flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-500 bg-gray-100 rounded-full px-2 py-0.5">Status</span>
            <div className="relative">
              <select
                className="appearance-none bg-transparent pr-8 pl-2 py-1.5 text-sm text-gray-700 focus:outline-none cursor-pointer"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              <span className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 text-gray-400">▾</span>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={loadOrders}
            className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-colors flex items-center gap-2 shadow-sm"
          >
            <span>🔄</span>
            Refresh
          </button>
          {orders.length > 0 && (
            <>
           {/*   <button
                onClick={exportOrders}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
              > 
                <span>📥</span>
                Export
              </button> */}
              <button
                onClick={clearAllOrders}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2 shadow-sm"
              >
                <span>🗑️</span>
                Clear All
              </button>
            </>
          )}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                  Order ID
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                  Items
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                  Actions
                </th>
                <th className="px-6 py-4 text-right text-sm font-semibold uppercase tracking-wider">
                  Total
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filtered.length > 0 ? (
                filtered.map((order, index) => (
                  <tr 
                    key={order.id} 
                    className={`hover:bg-gray-50 transition-colors duration-200 ${
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                    }`}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                            <span className="text-indigo-600 font-bold text-sm">
                              #{order.id.toString().slice(-4)}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            Order #{order.id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {new Date(order.date).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 max-w-md">
                        <div className="space-y-1">
                          {order.items.map((item, itemIndex) => (
                            <div 
                              key={itemIndex}
                              className="flex justify-between items-center bg-gray-100 rounded-lg px-3 py-2"
                            >
                              <span className="font-medium text-gray-800">
                                {item.name}
                              </span>
                              <div className="flex items-center gap-2">
                                <span className="text-gray-600 text-sm">
                                  ×{item.quantity}
                                </span>
                                <span className="text-green-600 font-semibold text-sm">
                                  {(item.price * item.quantity).toLocaleString("en-IN", {
                                    style: "currency",
                                    currency: "INR",
                                    minimumFractionDigits: 0,
                                  })}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="mt-2 text-xs text-gray-500">
                          {order.items.length} item{order.items.length !== 1 ? 's' : ''} total
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {order.status === 'Pending' ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => approveOrder(order.id)}
                            className="px-3 py-1 rounded-md text-sm font-medium shadow-sm transition bg-green-600 text-white hover:bg-green-700"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => cancelOrder(order.id)}
                            className="px-3 py-1 rounded-md text-sm font-medium shadow-sm transition bg-red-600 text-white hover:bg-red-700"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                          order.status === 'Approved'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {order.status}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="text-lg font-bold text-green-600">
                        {order.total.toLocaleString("en-IN", {
                          style: "currency",
                          currency: "INR",
                          minimumFractionDigits: 0,
                        })}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center">
                    <div className="text-gray-400 text-6xl mb-4">📦</div>
                    <h3 className="text-xl font-semibold text-gray-600 mb-2">No Orders Found</h3>
                    <p className="text-gray-500">
                      {search ? 'No orders match your search criteria.' : 'There are no orders to display at the moment.'}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Summary Footer */}
        {orders.length > 0 && (
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-600">
                Showing {filtered.length} of {orders.length} order{orders.length !== 1 ? 's' : ''}
              </div>
              <div className="text-lg font-semibold text-gray-800">
                Total Revenue: {orders.reduce((sum, order) => sum + order.total, 0).toLocaleString("en-IN", {
                  style: "currency",
                  currency: "INR",
                  minimumFractionDigits: 0,
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
