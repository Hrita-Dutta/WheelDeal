import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { showSuccess, showError } from "../../utils/toast";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!password || !confirmPassword) {
      return showError("All fields are required");
    }

    if (password !== confirmPassword) {
      return showError("Passwords do not match");
    }

    try {
      setLoading(true);

      const res = await axios.post(
        `http://localhost:8080/api/auth/reset-password/${token}`,
        { password },
      );

      showSuccess(res.data.message);
      navigate("/login");
    } catch (err) {
      showError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wd-auth-shell items-center justify-center px-4">
      <div className="wd-auth-panel w-full max-w-md p-8">
        <span className="wd-kicker">New Password</span>
        <h2 className="mt-3 text-2xl font-bold text-[var(--wd-primary)]">
          Reset Password
        </h2>
        <p className="mb-5 mt-2 text-sm text-[var(--wd-text-muted)]">
          Enter your new password below.
        </p>

        <input
          type="password"
          placeholder="New password"
          className="wd-input mb-4 px-4 py-3"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <input
          type="password"
          placeholder="Confirm new password"
          className="wd-input mb-4 px-4 py-3"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="wd-btn-primary w-full py-3 text-sm disabled:opacity-60"
        >
          {loading ? "Resetting..." : "Reset Password"}
        </button>
      </div>
    </div>
  );
};

export default ResetPassword;
