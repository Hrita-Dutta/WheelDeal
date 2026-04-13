import { useState } from "react";
import axios from "axios";
import { showSuccess, showError } from "../../utils/toast";

const API_BASE = "http://localhost:8080/api";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      showError("Please enter your email");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(normalizedEmail)) {
      showError("Please enter a valid email address");
      return;
    }

    try {
      setLoading(true);
      setSent(false);

      const res = await axios.post(`${API_BASE}/auth/forgot-password`, {
        email: normalizedEmail,
      });

      showSuccess(res.data.message);
      setSent(true);
    } catch (err) {
      showError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wd-auth-shell items-center justify-center px-4">
      <div className="wd-auth-panel w-full max-w-md p-8">
        <span className="wd-kicker">Account Recovery</span>
        <h2 className="mt-3 text-2xl font-bold text-[var(--wd-primary)]">
          Forgot Password
        </h2>
        <p className="mb-5 mt-2 text-sm text-[var(--wd-text-muted)]">
          Enter your email and we’ll send you a reset link.
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Enter your email"
            className="wd-input mb-4 px-4 py-3"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />

          <button
            type="submit"
            disabled={loading}
            className="wd-btn-primary w-full py-3 text-sm disabled:opacity-60"
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        {sent && (
          <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            Check your inbox and spam folder for the reset email.
          </p>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
