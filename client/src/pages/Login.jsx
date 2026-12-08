import { useState } from "react";
import { Eye, EyeOff, Mail, Lock, MapPinned, ArrowRight } from "lucide-react";
import loginBackground from "../assets/login-page.webp";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);
    try {
      const result = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email,
          password,
        }),
      });
      // console.log("login passed", result);
      if (result.user.role === "client") {
        localStorage.setItem("token", result.token);
        localStorage.setItem("user", JSON.stringify(result.user));

        navigate("/client/dashboard");
      } else if (result.user.role === "technicien") {
        localStorage.setItem("token", result.token);
        localStorage.setItem("user", JSON.stringify(result.user));

        navigate("/technicien/dashboard");
      } else {
        setError("Unknown user role");
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      className="relative min-h-screen flex items-center justify-center
      bg-cover bg-center bg-no-repeat overflow-hidden p-5"
      style={{ backgroundImage: `url(${loginBackground})` }}
    >
      {/* Background overlay */}
      <div className="absolute inset-0 bg-slate-950/20" />

      {/* Login Card */}
      <div
        className="login-card relative z-10 w-full max-w-md
        rounded-3xl border border-white/30
        bg-slate-500/25 backdrop-blur-[30px]
        shadow-2xl p-8 sm:p-10"
      >
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div
            className="floating-icon bg-blue-600 text-white
            p-3 rounded-2xl mb-4 shadow-lg shadow-blue-600/30"
          >
            <MapPinned size={30} />
          </div>

          <h1 className="text-3xl font-bold text-white">GeoAssist</h1>

          <p className="text-white/80 mt-2">
            Welcome back! Sign in to continue.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div>
            <label
              className="block text-sm font-semibold
              text-white mb-2"
            >
              Email address
            </label>

            <div
              className="input-container flex items-center gap-3
  rounded-xl border border-white/30
  bg-slate-800/20 px-4"
            >
              <Mail size={19} className="text-slate-600" />

              <input
                type="email"
                placeholder="you@example.com"
                className="w-full bg-transparent py-3.5
    text-slate-900 outline-none
    placeholder:text-slate-600"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label
              className="block text-sm font-semibold
    text-slate-900 mb-2"
            >
              Password
            </label>

            <div
              className="input-container flex items-center gap-3
    rounded-xl border border-white/30
    bg-slate-800/20 px-4"
            >
              <Lock size={19} className="text-slate-600" />

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                className="w-full bg-transparent py-3.5
      text-slate-900 outline-none
      placeholder:text-slate-600"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-slate-600 hover:text-blue-700
      transition-colors"
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          {/* Remember me */}
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-white/90">
              <input type="checkbox" className="accent-blue-500" />
              Remember me
            </label>

            <a
              href="#"
              className="font-semibold text-white
              hover:text-blue-200 transition-colors"
            >
              Forgot password?
            </a>
          </div>
          {/* error */}
          {error && (
            <p className="text-sm text-red-700 bg-red-100/70 p-3 rounded-lg">
              {error}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="login-button group w-full flex items-center
            justify-center gap-2 rounded-xl bg-blue-600
            py-3.5 font-semibold text-white
            shadow-lg shadow-blue-600/20"
          >
            {loading ? "Signing in..." : "Sign in"}

            {!loading && (
              <ArrowRight
                size={19}
                className="transition-transform group-hover:translate-x-1"
              />
            )}
          </button>
        </form>

        <p className="text-center text-xs text-white/70 mt-8">
          Secure access to GeoAssist
        </p>
      </div>
    </main>
  );
}
