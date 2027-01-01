import React, { useState } from "react";
import assets from "../assets/assets";
import { useAuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const inputClass =
  "w-full py-3.5 pl-11 pr-4 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 text-base sm:text-sm outline-none focus:border-violet-400/70 focus:bg-white/[0.07] focus:ring-4 focus:ring-violet-500/15 transition";

const Icon = ({ children }) => (
  <svg
    className="h-4 w-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </svg>
);
const UserIcon = () => (
  <Icon>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
  </Icon>
);
const MailIcon = () => (
  <Icon>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </Icon>
);
const LockIcon = () => (
  <Icon>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </Icon>
);

const Field = ({ icon, children }) => (
  <div className="relative">
    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
      {icon}
    </span>
    {children}
  </div>
);

const getStrength = (p) => {
  let s = 0;
  if (p.length >= 8) s++;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
  if (/\d/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return s;
};
const strengthLabels = ["Too weak", "Weak", "Okay", "Good", "Strong"];
const strengthColors = [
  "bg-red-500",
  "bg-orange-500",
  "bg-yellow-500",
  "bg-lime-500",
  "bg-emerald-500",
];

const features = [
  { icon: "⚡", title: "Real-time", text: "Instant delivery with Socket.IO" },
  { icon: "👥", title: "Group chats", text: "Admins, members, shared media" },
  { icon: "🔒", title: "Secure", text: "JWT auth with silent refresh" },
];

const LoginPage = () => {
  const [currState, setCurrstate] = useState("login");
  const [fullName, setFullname] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [password, setPassword] = useState("");
  const [isDataSubmitted, setisDataSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuthContext();
  const navigate = useNavigate();

  const isSignUp = currState === "sign-up";
  const strength = getStrength(password);

  const switchMode = (mode) => {
    setCurrstate(mode);
    setisDataSubmitted(false);
  };

  const onHandleSubmit = async (event) => {
    event.preventDefault();

    if (isSignUp && !isDataSubmitted) {
      setisDataSubmitted(true);
      return;
    }

    setLoading(true);
    try {
      await login(isSignUp ? "signup" : "login", {
        fullName,
        email,
        bio,
        password,
      });
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative min-h-[100dvh] overflow-hidden flex items-center justify-center px-4 sm:px-6 py-8 sm:py-10"
      style={{
        paddingTop: "max(2rem, env(safe-area-inset-top))",
        paddingBottom: "max(2rem, env(safe-area-inset-bottom))",
      }}
    >
      <style>{`
        @keyframes qc-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-10px) } }
        @keyframes qc-fade-up { from { opacity: 0; transform: translateY(18px) } to { opacity: 1; transform: none } }
        @keyframes qc-dot { 0%,80%,100% { opacity: .25; transform: translateY(0) } 40% { opacity: 1; transform: translateY(-3px) } }
        @keyframes qc-shine { 0% { background-position: 0% 50% } 100% { background-position: 200% 50% } }
        .qc-float { animation: qc-float 6s ease-in-out infinite }
        .qc-float-slow { animation: qc-float 8s ease-in-out infinite reverse }
        .qc-fade-up { animation: qc-fade-up .6s ease-out both }
        .qc-dot { animation: qc-dot 1.2s infinite }
        .qc-shine { background-size: 200% auto; animation: qc-shine 5s linear infinite }
        @media (prefers-reduced-motion: reduce) {
          .qc-float, .qc-float-slow, .qc-fade-up, .qc-dot, .qc-shine { animation: none }
        }
      `}</style>

      {/* grid pattern */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          maskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />

      {/* glow blobs (smaller on phones) */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 sm:-top-40 sm:-left-40 sm:h-[28rem] sm:w-[28rem] rounded-full bg-violet-600/30 blur-3xl animate-pulse" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 sm:-bottom-40 sm:-right-40 sm:h-[28rem] sm:w-[28rem] rounded-full bg-indigo-500/25 blur-3xl animate-pulse" />
      <div className="pointer-events-none absolute top-1/3 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-fuchsia-500/10 blur-3xl" />
<div className="relative z-10 w-full max-w-6xl flex items-center justify-center lg:gap-24 gap-16">
      
        {/* ================= LEFT (desktop only) ================= */}
        <div className="hidden lg:flex flex-col gap-10 max-w-lg qc-fade-up">
          <img src={assets.logo_big} alt="QuickChat" className="w-40" />

          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-gray-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Live and ready to chat
            </span>
            <h1 className="mt-5 text-5xl font-bold text-white leading-[1.1]">
              Conversations that{" "}
              <span className="qc-shine bg-gradient-to-r from-violet-300 via-fuchsia-300 to-indigo-300 bg-clip-text text-transparent">
                never wait.
              </span>
            </h1>
            <p className="mt-5 text-gray-400 leading-relaxed">
              Message friends, build group chats, share images and see who is
              online, all in real time.
            </p>
          </div>

          {/* floating chat preview */}
          <div className="relative h-52">
            <div className="qc-float absolute left-0 top-0 w-72 rounded-2xl border border-white/10 bg-white/[0.06] backdrop-blur-xl p-4 shadow-xl">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="h-9 w-9 rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center text-sm font-semibold text-white">
                    R
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#1b1530] bg-emerald-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Rahul</p>
                  <p className="text-xs text-emerald-400">Online</p>
                </div>
              </div>
              <div className="mt-3 rounded-xl rounded-tl-none bg-white/10 px-3 py-2 text-sm text-gray-100">
                Are you free for a quick call? 👋
              </div>
            </div>

            <div className="qc-float-slow absolute left-36 top-24 w-64 rounded-2xl border border-white/10 bg-violet-500/20 backdrop-blur-xl p-4 shadow-xl">
              <p className="text-sm text-white">Yes! Sending the design now 🚀</p>
              <div className="mt-2 flex items-center gap-1 text-xs text-violet-200">
                <span>typing</span>
                <span className="qc-dot h-1 w-1 rounded-full bg-violet-200" />
                <span
                  className="qc-dot h-1 w-1 rounded-full bg-violet-200"
                  style={{ animationDelay: ".2s" }}
                />
                <span
                  className="qc-dot h-1 w-1 rounded-full bg-violet-200"
                  style={{ animationDelay: ".4s" }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-xl border border-white/10 bg-white/5 p-3"
              >
                <div className="text-lg">{f.icon}</div>
                <p className="mt-1 text-sm font-medium text-white">{f.title}</p>
                <p className="text-xs text-gray-400">{f.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ================= RIGHT ================= */}
        <div className="w-full max-w-md qc-fade-up" style={{ animationDelay: ".1s" }}>
          {/* mobile / tablet header */}
          <div className="lg:hidden text-center mb-6">
            <img
              src={assets.logo_big}
              alt="QuickChat"
              className="w-28 sm:w-32 mx-auto"
            />
            <h1 className="mt-4 text-2xl sm:text-3xl font-bold text-white leading-tight">
              Conversations that{" "}
              <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-indigo-300 bg-clip-text text-transparent">
                never wait.
              </span>
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              Chat 1-1 or in groups, in real time.
            </p>
          </div>

          {/* gradient border wrapper */}
          <div className="rounded-3xl bg-gradient-to-br from-violet-500/50 via-white/10 to-indigo-500/50 p-px shadow-2xl shadow-violet-900/40">
            <form
              onSubmit={onHandleSubmit}
              className="rounded-3xl bg-[#14102a]/90 backdrop-blur-2xl p-5 sm:p-9 flex flex-col gap-4 sm:gap-5 text-white"
            >
              {/* login / sign up switch */}
              <div className="grid grid-cols-2 rounded-xl bg-white/5 p-1 text-sm">
                {[
                  { key: "login", label: "Log in" },
                  { key: "sign-up", label: "Sign up" },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => switchMode(tab.key)}
                    className={`rounded-lg py-3 sm:py-2.5 font-medium transition cursor-pointer ${
                      currState === tab.key
                        ? "bg-gradient-to-r from-violet-500 to-indigo-600 text-white shadow"
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* heading */}
              <div>
                <div className="flex items-center gap-1">
                  {isSignUp && isDataSubmitted && (
                    <button
                      type="button"
                      onClick={() => setisDataSubmitted(false)}
                      className="-ml-2 h-10 w-10 flex items-center justify-center text-xl text-gray-300 hover:text-white cursor-pointer"
                      aria-label="Back"
                    >
                      ←
                    </button>
                  )}
                  <h2 className="text-xl sm:text-2xl font-bold">
                    {isSignUp
                      ? isDataSubmitted
                        ? "Tell us about you"
                        : "Create your account"
                      : "Welcome back 👋"}
                  </h2>
                </div>
                <p className="mt-1 text-sm text-gray-400">
                  {isSignUp
                    ? isDataSubmitted
                      ? "One last step and you are in."
                      : "Join QuickChat in under a minute."
                    : "Log in to pick up where you left off."}
                </p>
              </div>

              {/* step indicator */}
              {isSignUp && (
                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <span>Step {isDataSubmitted ? 2 : 1} of 2</span>
                  <div className="flex flex-1 gap-2">
                    <div className="h-1 flex-1 rounded-full bg-violet-500" />
                    <div
                      className={`h-1 flex-1 rounded-full transition-colors duration-500 ${
                        isDataSubmitted ? "bg-violet-500" : "bg-white/10"
                      }`}
                    />
                  </div>
                </div>
              )}

              {/* step 1 */}
              {!isDataSubmitted && (
                <>
                  {isSignUp && (
                    <Field icon={<UserIcon />}>
                      <input
                        onChange={(e) => setFullname(e.target.value)}
                        value={fullName}
                        type="text"
                        placeholder="Full name"
                        autoComplete="name"
                        required
                        className={inputClass}
                      />
                    </Field>
                  )}

                  <Field icon={<MailIcon />}>
                    <input
                      onChange={(e) => setEmail(e.target.value)}
                      value={email}
                      type="email"
                      inputMode="email"
                      autoCapitalize="none"
                      autoCorrect="off"
                      autoComplete="email"
                      placeholder="Email address"
                      required
                      className={inputClass}
                    />
                  </Field>

                  <div>
                    <Field icon={<LockIcon />}>
                      <input
                        onChange={(e) => setPassword(e.target.value)}
                        value={password}
                        type={showPassword ? "text" : "password"}
                        autoComplete={isSignUp ? "new-password" : "current-password"}
                        placeholder="Password"
                        required
                        minLength={isSignUp ? 8 : undefined}
                        className={`${inputClass} pr-20`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((p) => !p)}
                        className="absolute right-1 top-1/2 -translate-y-1/2 px-3 py-2 text-xs text-gray-400 hover:text-white cursor-pointer"
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </Field>

                    {/* strength meter */}
                    {isSignUp && password && (
                      <div className="mt-2">
                        <div className="flex gap-1.5">
                          {[0, 1, 2, 3].map((i) => (
                            <div
                              key={i}
                              className={`h-1 flex-1 rounded-full transition-colors ${
                                i < strength
                                  ? strengthColors[strength]
                                  : "bg-white/10"
                              }`}
                            />
                          ))}
                        </div>
                        <p className="mt-1 text-xs text-gray-400">
                          {strengthLabels[strength]} · use 8+ characters with
                          letters, numbers and symbols
                        </p>
                      </div>
                    )}
                  </div>

                  {!isSignUp && (
                    <div className="text-right -mt-2">
                      <button
                        type="button"
                        onClick={() => navigate("/forgot-password")}
                        className="py-2 pl-3 text-sm text-violet-400 hover:text-violet-300 cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}
                </>
              )}

              {/* step 2 */}
              {isSignUp && isDataSubmitted && (
                <>
                  <div>
                    <textarea
                      onChange={(e) => setBio(e.target.value)}
                      value={bio}
                      rows={4}
                      maxLength={120}
                      placeholder="Write a short bio"
                      required
                      className="w-full p-3.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 text-base sm:text-sm outline-none focus:border-violet-400/70 focus:ring-4 focus:ring-violet-500/15 transition resize-none"
                    />
                    <p className="mt-1 text-right text-xs text-gray-500">
                      {bio.length}/120
                    </p>
                  </div>
                  <label className="flex items-start gap-3 py-1 text-sm sm:text-xs text-gray-300 cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      className="mt-0.5 h-4 w-4 accent-violet-500"
                    />
                    <span>I agree to the terms & use policy</span>
                  </label>
                </>
              )}

              {/* submit */}
              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-600 text-white text-base sm:text-sm font-medium cursor-pointer shadow-lg shadow-violet-600/30 hover:shadow-violet-600/50 hover:brightness-110 active:scale-[0.99] transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading && (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                )}
                {loading
                  ? "Please wait..."
                  : isSignUp
                    ? isDataSubmitted
                      ? "Create account"
                      : "Continue"
                    : "Log in"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;