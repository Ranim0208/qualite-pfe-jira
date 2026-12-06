import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { login, signup } from "../../services/authService"
import "../../styles/auth.css"
import Toast from "../../components/message/Toast"

export default function AuthPage() {

  const navigate = useNavigate()
  const [isLogin, setIsLogin] = useState(true)

  const [loginForm, setLoginForm] = useState({ email: "", password: "" })
  const [signupForm, setSignupForm] = useState({ name: "", email: "", password: "", role: "" })
  const [toast, setToast] = useState({ message: "", type: "" })

  // ================= LOGIN =================
  const handleLogin = async (e) => {
    e.preventDefault()
    try {
      const data = await login(loginForm)
      const token = data.token.replace("Bearer ", "")
      localStorage.setItem("token", token)
      localStorage.setItem("user", JSON.stringify(data.user))
      setToast({ message: "Welcome back!", type: "success" })
      const role = data.user.role
      setTimeout(() => {
        if (role === "student") void navigate("/student")
        else if (role === "supervisor") void navigate("/supervisor")
        else if (role === "company") void navigate("/company")
      }, 1500)
    } catch (err) {
      setToast({ message: err.response?.data?.message || "Login failed!", type: "error" })
    }
  }

  // ================= SIGNUP =================
  const handleSignup = async (e) => {
    e.preventDefault()
    try {
      const res = await signup(signupForm)
      setToast({ message: res.message || "Account created successfully!", type: "success" })
      setIsLogin(true)
    } catch (err) {
      setToast({ message: err.response?.data?.message || "Signup failed!", type: "error" })
    }
  }

  return (
    <div className="auth-page">

      {/* Animated background orbs */}
      <div className="auth-orb auth-orb-1"></div>
      <div className="auth-orb auth-orb-2"></div>
      <div className="auth-orb auth-orb-3"></div>
      <div className="auth-grid"></div>

      {/* Watermark */}
      <div className="auth-watermark">PFE</div>

      <div className={`auth-container ${!isLogin ? "right-panel-active" : ""}`}>

        {/* ================= SIGN UP ================= */}
        <div className="form-container sign-up-container">
          <form onSubmit={handleSignup}>
            <div className="auth-form-badge">New Account</div>
            <h1 className="auth-title">Join the Platform</h1>
            <p className="auth-subtitle">Start managing your final year project</p>

            <input
              type="text"
              placeholder="Full name"
              required
              onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
            />

            <input
              type="email"
              placeholder="Email address"
              required
              onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
            />

            <input
              type="password"
              placeholder="Password"
              required
              onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
            />

            <select aria-label="Select your role" required value={signupForm.role}
              onChange={(e) => setSignupForm({ ...signupForm, role: e.target.value })}
            >
              <option value="" disabled hidden>Select your role</option>
              <option value="student">Student</option>
              <option value="supervisor">Supervisor</option>
              <option value="company">Company</option>
            </select>

            <button type="submit" className="auth-btn">Create Account →</button>
          </form>
        </div>

        {/* ================= SIGN IN ================= */}
        <div className="form-container sign-in-container">
          <form onSubmit={handleLogin}>
            <div className="auth-form-badge">Welcome Back</div>
            <h1 className="auth-title">Sign In</h1>
            <p className="auth-subtitle">Access your project dashboard</p>

            <input
              type="email"
              placeholder="Email address"
              required
              onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
            />

            <input
              type="password"
              placeholder="Password"
              required
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
            />

            <button type="submit" className="auth-btn">Sign In →</button>
          </form>
        </div>

        {/* ================= OVERLAY ================= */}
        <div className="overlay-container">
          <div className="overlay">

            <div className="overlay-panel overlay-left">
              <div className="overlay-logo">PFE</div>
              <h2 className="overlay-title">Already have<br/>an account?</h2>
              <p className="overlay-text">Sign in to continue tracking your project progress</p>
              <button type="button" className="ghost" onClick={() => setIsLogin(true)}>
                ← Sign In
              </button>
            </div>

            <div className="overlay-panel overlay-right">
              <div className="overlay-logo">PFE</div>
              <h2 className="overlay-title">New here?</h2>
              <p className="overlay-text">Create your account and start collaborating on your final year project</p>
              <button type="button" className="ghost" onClick={() => setIsLogin(false)}>
                Get Started →
              </button>
            </div>

          </div>
        </div>

      </div>

      {/* ================= TOAST ================= */}
      {toast.message && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast({ message: "", type: "" })}
        />
      )}

    </div>
  )
}
