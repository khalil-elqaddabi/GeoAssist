import { useState } from "react";
import { ClipboardList, Eye, EyeOff, MapPin, MapPinned, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import Button from "../components/ui/Button";
import ErrorMessage from "../components/ui/ErrorMessage";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (result.user.role !== "client" && result.user.role !== "technicien") {
        setError("This account does not have an available workspace.");
        return;
      }
      localStorage.setItem("token", result.token);
      localStorage.setItem("user", JSON.stringify(result.user));
      navigate(result.user.role === "client" ? "/client/dashboard" : "/technicien/dashboard", { replace: true });
    } catch (requestError) {
      setError(requestError.message || "Could not sign in. Check your details and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen bg-[#F8FAFC] lg:grid-cols-2">
      <section className="relative hidden flex-col justify-between border-r border-[#E2E8F0] bg-white p-12 text-[#0F172A] lg:flex">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0D9488] text-white shadow-xs">
            <MapPinned size={20} />
          </span>
          <div>
            <span className="text-lg font-semibold tracking-tight text-[#0F172A]">GeoAssist</span>
            <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
              Field Operations Platform
            </p>
          </div>
        </div>

        <div className="max-w-md space-y-6">
          <h1 className="text-3xl font-semibold tracking-tight text-[#0F172A]">
            Coordinate sites and field interventions with precision.
          </h1>
          <p className="text-sm leading-6 text-[#64748B]">
            A unified workspace for clients to register service locations and for technicians to manage active field interventions in real time.
          </p>

          <ul className="space-y-4 border-t border-[#E2E8F0] pt-6">
            <li className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0D9488]">
                <MapPin size={15} />
              </span>
              <div>
                <p className="text-sm font-medium text-[#0F172A]">Sector-aware mapping</p>
                <p className="text-xs leading-5 text-[#64748B]">
                  Pin service sites and requests directly inside designated geographic sectors.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0D9488]">
                <ClipboardList size={15} />
              </span>
              <div>
                <p className="text-sm font-medium text-[#0F172A]">Live intervention tracking</p>
                <p className="text-xs leading-5 text-[#64748B]">
                  Follow status transitions from assignment through completion and field notes.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0D9488]">
                <ShieldCheck size={15} />
              </span>
              <div>
                <p className="text-sm font-medium text-[#0F172A]">Role-based workspaces</p>
                <p className="text-xs leading-5 text-[#64748B]">
                  Dedicated operational views tailored for clients and field technicians.
                </p>
              </div>
            </li>
          </ul>
        </div>

        <p className="text-xs text-[#64748B]">
          GeoAssist Workspace · Secure Role Access
        </p>
      </section>

      <section className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center lg:hidden">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#0D9488] text-white shadow-xs">
              <MapPinned size={22} />
            </div>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#0F172A]">GeoAssist</h1>
            <p className="mt-1 text-sm text-[#64748B]">Sign in to manage your service workspace.</p>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_2px_0_rgba(15,23,42,0.03)] sm:p-8">
            <div className="mb-6">
              <h2 className="text-xl font-semibold tracking-tight text-[#0F172A]">Welcome back</h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Enter your credentials to access your workspace.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-[#0F172A]">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] outline-none transition-colors placeholder:text-slate-400 focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/15"
                />
              </div>

              <div>
                <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-[#0F172A]">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    className="h-11 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 pr-11 text-sm text-[#0F172A] outline-none transition-colors placeholder:text-slate-400 focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/15"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center text-[#64748B] transition-colors hover:text-[#0F172A]"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <ErrorMessage>{error}</ErrorMessage>

              <Button type="submit" disabled={loading} className="h-11 w-full">
                {loading ? "Signing in..." : "Sign in"}
              </Button>
            </form>
          </div>

          <p className="mt-6 text-center text-xs text-[#64748B]">
            Protected session access for GeoAssist clients and technicians
          </p>
        </div>
      </section>
    </main>
  );
}
