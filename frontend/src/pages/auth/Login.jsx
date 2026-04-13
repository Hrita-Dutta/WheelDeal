import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "../../features/auth/authSlice";
import {
  FaCheckCircle,
  FaShieldAlt,
  FaStar,
  FaEye,
  FaEyeSlash,
  FaCarSide,
} from "react-icons/fa";
import { showSuccess, showError } from "../../utils/toast";

const Login = () => {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const nav = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLogin = async () => {
    const result = await dispatch(loginUser(formData));

    if (loginUser.fulfilled.match(result)) {
      showSuccess("Login successful!");

      const role = result.payload.role;

      if (role === "admin") nav("/admin/dashboard");
      else if (role === "owner") nav("/owner/dashboard");
      else nav("/");
    } else {
      showError(result.payload || "Login failed");
    }
  };

  return (
    <div className="wd-auth-shell">
      <div className="wd-auth-side hidden lg:flex lg:w-1/2 flex-col justify-between p-12">
        <NavLink to="/">
          <h1 className="text-4xl font-bold">
            Wheel<span className="text-orange-500">Deal</span>
          </h1>
        </NavLink>

        <div className="space-y-10">
          {/* Hero Text */}
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-3 leading-snug">
              <div className="flex items-center justify-center gap-2">
                <span>Drive Anywhere, Anytime</span>
                <FaCarSide size={50} className="text-orange-400 text-xl" />
              </div>
            </h2>
            <p className="text-blue-200 text-sm">
              Explore trusted vehicles across Nepal with ease.
            </p>
          </div>

          {/* Features */}
          <div className="grid gap-4">
            <div className="wd-auth-side-card flex items-center gap-4 p-4">
              <FaCheckCircle className="text-green-400 text-lg" />
              <span className="text-sm text-blue-100">
                Verified Vehicles & Owners
              </span>
            </div>

            <div className="wd-auth-side-card flex items-center gap-4 p-4">
              <FaShieldAlt className="text-blue-300 text-lg" />
              <span className="text-sm text-blue-100">
                Secure & Reliable Booking
              </span>
            </div>

            <div className="wd-auth-side-card flex items-center gap-4 p-4">
              <FaStar className="text-yellow-400 text-lg" />
              <span className="text-sm text-blue-100">
                Trusted by Many Happy Customers
              </span>
            </div>
          </div>
        </div>

        <div className="text-xs text-blue-300 text-center">
          © {new Date().getFullYear()} WheelDeal
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 sm:p-8">
        <div className="wd-auth-panel w-full max-w-md p-8 sm:p-10">
          <div className="mb-8">
            <span className="wd-kicker">Account Access</span>
            <h2 className="mt-3 text-3xl font-bold text-[var(--wd-primary)]">
              Welcome Back
            </h2>
            <p className="mt-2 text-sm text-[var(--wd-text-muted)]">
              Login to your account to continue
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className="wd-label">Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className="wd-input px-4 py-3"
              />
            </div>

            <div>
              <label className="wd-label">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="wd-input px-4 py-3 pr-12"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--wd-text-muted)]"
                >
                  {showPassword ? (
                    <FaEyeSlash className="w-5 h-5" />
                  ) : (
                    <FaEye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <NavLink
                to="/forgot-password"
                className="text-sm font-medium text-[var(--wd-accent)] hover:underline"
              >
                Forgot Password?
              </NavLink>
            </div>

            <button
              onClick={handleLogin}
              disabled={loading}
              className="wd-btn-primary w-full py-3 text-sm disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login"}
            </button>

            <div className="mt-6 text-center text-sm text-[var(--wd-text-muted)]">
              Don't have an account?{" "}
              <span
                onClick={() => nav("/register")}
                className="cursor-pointer font-semibold text-[var(--wd-accent)] hover:underline"
              >
                Sign Up
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
