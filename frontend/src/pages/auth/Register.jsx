import { useNavigate, NavLink } from "react-router-dom";
import axios from "axios";
import { Formik } from "formik";
import * as Yup from "yup";
import { showSuccess, showError } from "../../utils/toast";
import { FaCarSide, FaCheckCircle, FaShieldAlt, FaStar } from "react-icons/fa";

const API_BASE = "http://localhost:8080/api";

const Register = () => {
  const navigate = useNavigate();

  const validationSchema = Yup.object({
    accountType: Yup.string().required("Select account type"),
    firstName: Yup.string().required("First name is required"),
    lastName: Yup.string().required("Last name is required"),
    email: Yup.string().email("Invalid email").required("Email is required"),
    phone: Yup.string().required("Phone is required"),
    password: Yup.string()
      .required("Password is required")
      .min(6, "Minimum 6 characters required"),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("password")], "Passwords do not match")
      .required("Confirm password is required"),
    agreeTerms: Yup.boolean().oneOf(
      [true],
      "You must accept Terms & Privacy Policy",
    ),
    licenseNumber: Yup.string().when("accountType", {
      is: "owner",
      then: (schema) => schema.required("License number required"),
      otherwise: (schema) => schema.notRequired(),
    }),
    address: Yup.string().when("accountType", {
      is: "owner",
      then: (schema) => schema.required("Address required"),
      otherwise: (schema) => schema.notRequired(),
    }),
  });

  return (
    <div className="wd-auth-shell overflow-hidden">
      <div className="wd-auth-side hidden lg:flex lg:w-1/2 flex-col justify-between p-12">
        <NavLink to="/">
          <h1 className="text-4xl font-bold">
            Wheel<span className="text-orange-500">Deal</span>
          </h1>
        </NavLink>

        <div className="space-y-10">
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-3 flex items-center justify-center gap-2">
              Join WheelDeal
              <FaCarSide size={50} className="text-orange-400 text-2xl" />
            </h2>
            <p className="text-blue-200 text-sm">
              Start renting or listing vehicles easily
            </p>
          </div>

          <div className="grid gap-4">
            <div className="wd-auth-side-card flex items-center gap-4 p-4">
              <FaCheckCircle className="text-green-400 text-lg" />
              <span className="text-sm text-blue-100">
                Verified Users & Vehicles
              </span>
            </div>

            <div className="wd-auth-side-card flex items-center gap-4 p-4">
              <FaShieldAlt className="text-blue-300 text-lg" />
              <span className="text-sm text-blue-100">
                Secure Booking System
              </span>
            </div>

            <div className="wd-auth-side-card flex items-center gap-4 p-4">
              <FaStar className="text-yellow-400 text-lg" />
              <span className="text-sm text-blue-100">
                Trusted by Many Users
              </span>
            </div>
          </div>
        </div>

        <div className="text-xs text-blue-300 text-center">
          © {new Date().getFullYear()} WheelDeal
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 sm:p-8">
        <Formik
          initialValues={{
            accountType: "",
            firstName: "",
            lastName: "",
            email: "",
            phone: "",
            licenseNumber: "",
            address: "",
            password: "",
            confirmPassword: "",
            agreeTerms: false,
          }}
          validationSchema={validationSchema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const res = await axios.post(`${API_BASE}/auth/register`, values);

              showSuccess(res.data.message || "Account created successfully");
              navigate("/login");
            } catch (err) {
              const allErrors = err.response?.data?.errors
                ?.map((e) => e.msg)
                .join("\n");

              showError(
                allErrors ||
                  err.response?.data?.message ||
                  "Registration failed",
              );
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({
            values,
            handleChange,
            handleSubmit,
            errors,
            touched,
            setFieldValue,
            isSubmitting,
          }) => (
            <form onSubmit={handleSubmit} className="wd-auth-panel mx-auto w-full max-w-xl space-y-5 p-8 sm:p-10">
              <div>
                <span className="wd-kicker">Create Account</span>
                <h2 className="mt-3 text-3xl font-bold text-[var(--wd-primary)]">
                  Create Account
                </h2>
                <p className="mt-2 text-sm text-[var(--wd-text-muted)]">
                  Select your account type and fill in details
                </p>
              </div>

              {/* Account Type */}
              <div>
                <label className="wd-label">
                  I want to:
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setFieldValue("accountType", "customer")}
                    className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                      values.accountType === "customer"
                        ? "border-[var(--wd-accent)] bg-[var(--wd-accent-soft)] text-[var(--wd-accent-strong)]"
                        : "border-[var(--wd-border)] bg-white text-[var(--wd-text)]"
                    }`}
                  >
                    Customer
                  </button>

                  <button
                    type="button"
                    onClick={() => setFieldValue("accountType", "owner")}
                    className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                      values.accountType === "owner"
                        ? "border-[var(--wd-accent)] bg-[var(--wd-accent-soft)] text-[var(--wd-accent-strong)]"
                        : "border-[var(--wd-border)] bg-white text-[var(--wd-text)]"
                    }`}
                  >
                    Vehicle Owner
                  </button>
                </div>
                {touched.accountType && errors.accountType && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.accountType}
                  </p>
                )}
              </div>

              {/* Names */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <input
                    name="firstName"
                    value={values.firstName}
                    onChange={handleChange}
                    placeholder="First name"
                    className="wd-input px-4 py-3"
                  />
                  {touched.firstName && errors.firstName && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.firstName}
                    </p>
                  )}
                </div>

                <div>
                  <input
                    name="lastName"
                    value={values.lastName}
                    onChange={handleChange}
                    placeholder="Last name"
                    className="wd-input px-4 py-3"
                  />
                  {touched.lastName && errors.lastName && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.lastName}
                    </p>
                  )}
                </div>
              </div>

              {/* Email */}
              <div>
                <input
                  name="email"
                  value={values.email}
                  onChange={handleChange}
                  placeholder="Email"
                  className="wd-input px-4 py-3"
                />
                {touched.email && errors.email && (
                  <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                )}
              </div>

              {/* Phone */}
              <div>
                <input
                  name="phone"
                  value={values.phone}
                  onChange={handleChange}
                  placeholder="Phone"
                  className="wd-input px-4 py-3"
                />
                {touched.phone && errors.phone && (
                  <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                )}
              </div>

              {/* Owner Fields */}
              {values.accountType === "owner" && (
                <div className="space-y-4 rounded-2xl border border-orange-200 bg-[var(--wd-accent-soft)] p-4">
                  <div>
                    <input
                      name="licenseNumber"
                      value={values.licenseNumber}
                      onChange={handleChange}
                      placeholder="License Number"
                      className="wd-input px-4 py-3"
                    />
                    {touched.licenseNumber && errors.licenseNumber && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.licenseNumber}
                      </p>
                    )}
                  </div>

                  <div>
                    <input
                      name="address"
                      value={values.address}
                      onChange={handleChange}
                      placeholder="Address"
                      className="wd-input px-4 py-3"
                    />
                    {touched.address && errors.address && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.address}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Passwords */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <input
                    type="password"
                    name="password"
                    value={values.password}
                    onChange={handleChange}
                    placeholder="Password"
                    className="wd-input px-4 py-3"
                  />
                  {touched.password && errors.password && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.password}
                    </p>
                  )}
                </div>

                <div>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={values.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm Password"
                    className="wd-input px-4 py-3"
                  />
                  {touched.confirmPassword && errors.confirmPassword && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>
              </div>

              {/* Terms */}
              <div>
                <label className="flex items-center gap-2 text-sm text-[var(--wd-text-muted)]">
                  <input
                    type="checkbox"
                    name="agreeTerms"
                    checked={values.agreeTerms}
                    onChange={handleChange}
                  />
                  I agree to Terms & Privacy Policy
                </label>
                {touched.agreeTerms && errors.agreeTerms && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.agreeTerms}
                  </p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="wd-btn-primary w-full py-3 text-sm disabled:opacity-60"
              >
                {isSubmitting ? "Creating Account..." : "Create Account"}
              </button>

              <p className="text-center text-sm text-[var(--wd-text-muted)]">
                Already have an account?{" "}
                <span
                  onClick={() => navigate("/login")}
                  className="cursor-pointer font-semibold text-[var(--wd-accent)] hover:underline"
                >
                  Login
                </span>
              </p>
            </form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default Register;
