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
  FaGoogle,
  FaFacebookF,
} from "react-icons/fa";

const Login = () => {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);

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
      const role = result.payload.role;

      if (role === "admin") nav("/admin/dashboard");
      else if (role === "owner") nav("/owner/dashboard");
      else nav("/");
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* LEFT SIDE */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#1E3A5F] text-white p-12 flex-col justify-between">
        <NavLink to="/">
          <h1 className="text-4xl font-bold">
            Wheel<span className="text-orange-500">Deal</span>
          </h1>
        </NavLink>

        <div className="space-y-8">
          <div className="flex justify-center">
            <div className="border-4 rounded-2xl p-16 bg-blue-900 bg-opacity-30">
              <div className="w-48 h-32 flex items-center justify-center text-blue-400 text-sm">
                Car Image
              </div>
            </div>
          </div>

          <div className="text-center">
            <h2 className="text-3xl font-bold mb-3">Rent Your Perfect Ride</h2>
            <p className="text-blue-200">
              Many vehicles available across Nepal
            </p>
          </div>

          <div className="flex justify-center gap-6">
            <div className="flex flex-col items-center">
              <div className="bg-blue-700 p-3 rounded-lg mb-2">
                <FaCheckCircle className="w-6 h-6 text-green-400" />
              </div>
              <span className="text-sm text-blue-200">Verified</span>
            </div>

            <div className="flex flex-col items-center">
              <div className="bg-blue-700 p-3 rounded-lg mb-2">
                <FaShieldAlt className="w-6 h-6 text-blue-300" />
              </div>
              <span className="text-sm text-blue-200">Secure</span>
            </div>

            <div className="flex flex-col items-center">
              <div className="bg-blue-700 p-3 rounded-lg mb-2">
                <FaStar className="w-6 h-6 text-yellow-400" />
              </div>
              <span className="text-sm text-blue-200">4.5 Rating</span>
            </div>
          </div>
        </div>

        <div></div>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              Welcome Back
            </h2>
            <p className="text-gray-600">Login to your account to continue</p>
          </div>

          <div className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 pr-12"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                >
                  {showPassword ? (
                    <FaEyeSlash className="w-5 h-5" />
                  ) : (
                    <FaEye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Forgot Password */}
            <div className="flex justify-end">
              <NavLink
                to="/forgot-password"
                className="text-sm text-orange-500 hover:underline"
              >
                Forgot Password?
              </NavLink>
            </div>

            {/* Error */}
            <div className="min-h-5">
              {error && (
                <p className="text-red-500 text-sm text-center">{error}</p>
              )}
            </div>

            {/* Login Button */}
            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-lg transition"
            >
              {loading ? "Logging in..." : "Login"}
            </button>

            {/* OR Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-gray-50 text-gray-500">OR</span>
              </div>
            </div>

            {/* Social Login */}
            <div className="grid grid-cols-2 gap-4">
              <button className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 rounded-lg hover:bg-white transition bg-gray-50">
                <FaGoogle className="text-blue-500" />
                <span className="text-sm font-medium text-gray-700">
                  Google
                </span>
              </button>

              <button className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 rounded-lg hover:bg-white transition bg-gray-50">
                <FaFacebookF className="text-blue-600" />
                <span className="text-sm font-medium text-gray-700">
                  Facebook
                </span>
              </button>
            </div>

            {/* Sign Up */}
            <div className="text-center text-sm text-gray-600 mt-6">
              Don't have an account?{" "}
              <span
                onClick={() => nav("/register")}
                className="text-orange-500 font-semibold cursor-pointer hover:underline"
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
