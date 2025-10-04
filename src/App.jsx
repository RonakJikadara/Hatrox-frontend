import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import ScrollTop from "./components/ScrollTop";

import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Cart from "./pages/Cart";
import Register from "./pages/Register";
import OwnerLogin from "./pages/OwnerLogin";
import Admin from "./pages/AdminPanel";
import CreateProducts from "./pages/CreateProducts";
import Login from "./pages/Login";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

function App() {
  const Layout = () => (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <Outlet /> 
      </main>
      <ScrollTop />
      <Footer />
    </div>
  );

  return (
    <BrowserRouter>
      <RouteLogger />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

        </Route>

        <Route path="/admin/login" element={<OwnerLogin />} />
        <Route path="/admin/dashboard" element={<Admin />} />
        <Route path="/admin/create-products" element={<CreateProducts />} />
      </Routes>
    </BrowserRouter>
  );
}

function RouteLogger() {
  const loc = useLocation();
  useEffect(() => {
    console.log('[RouteLogger] route changed to', loc.pathname, 'at', Date.now());
  }, [loc.pathname]);
  return null;
}

export default App;
