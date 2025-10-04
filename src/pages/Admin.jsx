import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function Admin() {
  const [products, setProducts] = useState([]);
  const navigate = useNavigate();

  // Fetch products on component mount
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/products`);
      setProducts(res.data);
    } catch (err) {
      console.error("Error fetching products", err);
    }
  };

  const deleteAllProducts = async () => {
    if (!window.confirm("Are you sure you want to delete all products?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/admin/products`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts([]);
    } catch (err) {
      console.error("Error deleting products", err);
    }
  };

  return (
    <>
<div className="flex">
  <div id="menu" className="h-screen w-64 bg-yellow-700"></div>
  <div id="form" className="h-screen flex-1 bg-green-700"></div>
</div>


    </>
  );
}

export default Admin;


