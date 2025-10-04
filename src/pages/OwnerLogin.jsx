import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function OwnerLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }



    try {
      setLoading(true);
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/owners/login`,
        { email, password }, { 
        withCredentials: true 
      }
      );

      // Store JWT token for authentication
      localStorage.setItem("token", res.data.token);

      setSuccess("Login successful! Redirecting...");
      setTimeout(() => navigate("/admin/dashboard"), 1000);
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>

      {/* Error Message */}
      {error && (
        <div className="absolute top-5 left-1/2 -translate-x-1/2 p-3 rounded-md bg-red-500">
          <span className="inline-block mt-1 mb-1 text-white">{error}</span>
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="absolute top-5 left-1/2 -translate-x-1/2 p-3 rounded-md bg-blue-500">
          <span className="inline-block mt-1 mb-1 text-white">{success}</span>
        </div>
      )}

      {/*Design part */}
      <section className="mx-auto w-full max-w-md rounded-2xl bg-zinc-300 mt-64 ring-1 backdrop-blur-md ring-white/15 p-10 text-black border border-black">
        <h1 className="text-3xl font-serif ml-20  ">Admin Access</h1>
        <form className="mt-5 space-y-3" autoComplete="off" onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            className="w-full rounded-md bg-white/15 px-3 py-2 text-zinc-800 placeholder-zinc-800 font-semibold outline-none ring-1 ring-white/20 focus:ring-2 focus:ring-white/40 border border-white"
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            className="w-full rounded-md bg-white/15 px-3 py-2 text-zinc-800 placeholder-zinc-800 font-semibold outline-none  ring-1 ring-white/20 focus:ring-2 focus:ring-white/40 border border-white"
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-white text-lg text-gray-900 px-4 py-2.5 font-medium hover:bg-gray-200"
          >{loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </section>
    </>
  );
}

export default OwnerLogin;
