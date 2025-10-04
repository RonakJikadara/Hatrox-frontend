import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import MouseTracker from "../components/MouseTracker";
import { Link } from "react-router-dom";

function Register() {
  // Register form state from your registration code
  const [fullname, setFullname] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [errors, setErrors] = useState({});
  const firstInvalidRef = useRef(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  // Shared state
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Your handleRegister function as in registration page
  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    // mark that the user attempted submit so we enable live validation after this point
    setHasSubmitted(true);
    // run validation
    const valid = validateAll();
    if (!valid) {
      setError("Please fix the highlighted fields.");
      // focus first invalid field if present
      if (firstInvalidRef.current) firstInvalidRef.current.focus();
      return;
    }

    try {
      setLoading(true);
      await axios.post(`${import.meta.env.VITE_API_URL}/auth/register`, {
        fullname,
        email: regEmail,
        password: regPassword,
      });
      setSuccess("Account created successfully! You can now log in.");
      // save full name locally so footer can show it (even before login)
      try {
        if (fullname) localStorage.setItem("username", fullname);
      } catch (err) {
        // ignore
      }
      setFullname("");
      setRegEmail("");
      setRegPassword("");
  setHasSubmitted(false);
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  // Validation helpers
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function validateFullname(value) {
    if (!value || !value.trim()) return "Full name is required.";
    if (value.trim().length < 3) return "Full name must be at least 3 characters.";
    return "";
  }

  function validateEmail(value) {
    if (!value || !value.trim()) return "Email is required.";
    if (!emailRegex.test(value.trim())) return "Please enter a valid email address.";
    return "";
  }

  function validatePassword(value) {
    if (!value) return "Password is required.";
    if (value.length < 8) return "Password must be at least 8 characters.";
    if (!/[a-z]/.test(value)) return "Password must include a lowercase letter.";
    if (!/[A-Z]/.test(value)) return "Password must include an uppercase letter.";
    if (!/[0-9]/.test(value)) return "Password must include a number.";
    if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(value)) return "Password must include a special character.";
    return "";
  }

  function validateAll() {
    const f = validateFullname(fullname);
    const e = validateEmail(regEmail);
  const p = validatePassword(regPassword);

    const next = {};
    if (f) next.fullname = f;
    if (e) next.regEmail = e;
    if (p) next.regPassword = p;

    setErrors(next);
    // set ref to first invalid field for focus
  if (next.fullname) firstInvalidRef.current = document.querySelector('input[placeholder="Full Name"]');
  else if (next.regEmail) firstInvalidRef.current = document.querySelector('input[type="email"]');
  else if (next.regPassword) firstInvalidRef.current = document.querySelector('input[placeholder="Enter your password"]');
    else firstInvalidRef.current = null;

    return Object.keys(next).length === 0;
  }

  // live-validate small fields on change
  useEffect(() => {
    // only run live validation after the user has attempted to submit once
    if (!hasSubmitted) return;
    if (!fullname && !regEmail && !regPassword) return;
    const next = { ...errors };
    const f = validateFullname(fullname);
    if (f) next.fullname = f; else delete next.fullname;
    const e = validateEmail(regEmail);
    if (e) next.regEmail = e; else delete next.regEmail;
    const p = validatePassword(regPassword);
    if (p) next.regPassword = p; else delete next.regPassword;
    setErrors(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullname, regEmail, regPassword]);

  return (
    <>
      {/* Success Banner */}
      <div
        className={`fixed bottom-5 right-5 px-4 py-2 rounded-md bg-blue-500 text-white shadow-lg transform transition-all duration-500 ease-in-out
          ${success ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"}`}
      >
        {success}
      </div>

      {/* Error Toast */}
      <div
        className={`fixed bottom-5 right-5 px-4 py-2 rounded-md bg-red-500 text-white shadow-lg transform transition-all duration-500 ease-in-out
          ${error ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"}`}
      >
        {error}
      </div>

      <div className="flex items-center justify-center min-h-[calc(100vh-120px)] bg-zinc-200">
        <div className="shadow-xl rounded-xl overflow-hidden flex w-[900px] max-w-full h-[600px] bg-white">
          {/* Left panel: Registration form */}
          <div className="w-1/2 flex flex-col justify-center px-16 bg-white h-full">
            <h1 className="text-6xl font-serif ml-14 mb-10">Register</h1>
            <form
              autoComplete="off"
              onSubmit={handleRegister}
              className="w-full"
            >
              <input
                className="block bg-zinc-100 w-full px-4 py-3   border border-zinc-200 rounded-lg mb-6 placeholder:text-gray-400 font-medium"
                type="text"
                placeholder="Full Name"
                value={fullname}
                onChange={(e) => setFullname(e.target.value)}
                required
              />
              {hasSubmitted && errors.fullname && <div className="text-sm text-red-600 mb-4">{errors.fullname}</div>}
              <input
                className="block bg-zinc-100 w-full px-4 py-3  border border-zinc-200 rounded-lg mb-6 placeholder:text-gray-400 font-medium"
                type="email"
                placeholder="Enter your email address"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                required
              />
              {hasSubmitted && errors.regEmail && <div className="text-sm text-red-600 mb-4">{errors.regEmail}</div>}
              <div className="relative mb-6">
                <input
                  className="block bg-zinc-100 w-full px-4 py-3  border border-zinc-200 rounded-lg placeholder:text-gray-400 font-medium pr-10"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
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
              {hasSubmitted && errors.regPassword && <div className="text-sm text-red-600 mb-4">{errors.regPassword}</div>}

              {/* confirm password removed per request */}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-zinc-800 text-white rounded-full py-3 font-semibold transition hover:bg-white hover:text-black hover:border-zinc-800 border disabled:opacity-70 mb-6"
              >
                {loading ? "Processing..." : "Create My Account"}
              </button>

              <div className="w-full text-center mb-6 text-sm text-gray-400">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="text-blue-500 font-medium underline ml-1"
                >
                  Login
                </Link>
              </div>

              {/* Social buttons */}
              <div className="flex gap-5 justify-center">
                {/* Social buttons unchanged */}
              </div>
            </form>
          </div>

          {/* Right panel: EarthTracker */}
           <div className="hidden lg:flex flex-1 p-6">
    <div className="h-full w-full rounded-2xl overflow-hidden bg-black shadow-xl">
      {/*  MouseTracker */}
      
      or <MouseTracker className="h-full w-full" /> 
    </div>
  </div>
        </div>
      </div>
    </>
  );
}

export default Register;
