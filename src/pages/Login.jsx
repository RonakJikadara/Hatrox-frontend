import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import EarthTracker from "../components/EarthTracker";

function Login() {
  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Shared state
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!loginEmail || !loginPassword) {
      setError("Please fill in all login fields.");
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/auth/login`, {
        email: loginEmail,
        password: loginPassword
      }, { 
        withCredentials: true 
      });

      localStorage.setItem("token", res.data.token);
      if (res.data.user && (res.data.user.id || res.data.user._id)) {
        localStorage.setItem("userId", res.data.user.id || res.data.user._id);
      }
      // store a friendly username if provided by the backend
      try {
        // Prefer explicit full name fields returned by the backend. Avoid falling back to email.
        const name = res.data.user?.fullname || res.data.user?.name || res.data.user?.username || null;
        // don't store an email as the username
        if (name && !String(name).includes("@")) localStorage.setItem("username", name);
      } catch (err) {
        // ignore
      }
      console.log(res.data.token, res.data.user?.id || res.data.user?._id);
      

      setSuccess("Login successful! Redirecting...");
      setTimeout(() => navigate("/shop"), 1200);
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Success Banner */}
      <div
        className={`fixed bottom-5 right-5 px-4 py-2 rounded-md bg-blue-500 text-white shadow-lg transition-opacity duration-500 ${
          success ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        {success}
      </div>

      {/* Error Toast */}
      <div
        className={`fixed bottom-5 right-5 px-4 py-2 rounded-md bg-red-500 text-white shadow-lg transition-opacity duration-500 ${
          error ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        {error}
      </div>

      {/* Main content */}
      <div className="flex items-center justify-center min-h-[calc(100vh-120px)] bg-zinc-200">
        <div className="shadow-xl rounded-xl overflow-hidden flex w-[900px] max-w-full h-[600px] bg-white">
          {/* Left panel: Login form */}
          <div className="w-1/2 flex flex-col justify-center px-16 bg-white h-full">
            <h1 className="text-7xl font-serif ml-16 mb-10">Login</h1>
            <form autoComplete="off" onSubmit={handleLogin} className="w-full">
              <input
                className="block bg-zinc-100 w-full px-4 py-3 border  border-zinc-200 rounded-lg mb-6 placeholder:text-gray-400 font-medium"
                type="email"
                placeholder="Enter your email address"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
              />
              <div className="relative mb-6">
                <input
                  className="block bg-zinc-100 w-full px-4 py-3 border  border-zinc-200 rounded-lg placeholder:text-gray-400 font-medium pr-10"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <span role="img" aria-label="hide">
                      🙈
                    </span>
                  ) : (
                    <span role="img" aria-label="show">
                      👁️
                    </span>
                  )}
                </button>
              </div>

              

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-zinc-800 text-white mt-3 rounded-full py-3 font-semibold transition hover:bg-white hover:border-zinc-800 hover:text-black border disabled:opacity-70 mb-6"
              >
                {loading ? "Logging in..." : "Login"}
              </button>

              <div className="flex w-full items-center my-5">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="px-3 text-gray-400 text-xs font-medium">Or</span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>

              <div className="w-full text-center mb-6 text-sm text-gray-400">
                Not registered yet? Create an account{" "}
                <Link to="/Register" className="text-blue-500 font-medium underline ml-1">
                  Sign Up
                </Link>
              </div>
            </form>
          </div>

          {/* Right panel: Earth Tracker graphic */}
          <div className="w-1/2 flex items-center justify-center bg-black p-8 rounded-xl">
            <EarthTracker />
          </div>
        </div>
      </div>
    </>
  );
}

export default Login;
