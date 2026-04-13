import React, { useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { showSuccess, showError } from "../../utils/toast";

const API_BASE = "http://localhost:8080/api";

const validationSchema = Yup.object({
  currentPassword: Yup.string().required("Current password is required"),
  newPassword: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("New password is required")
    .notOneOf(
      [Yup.ref("currentPassword")],
      "New password cannot be the same as current password",
    ),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("newPassword")], "Passwords must match")
    .required("Confirm password is required"),
});

const PasswordField = ({ label, name, visible, onToggle, placeholder }) => (
  <div>
    <label className="wd-label">{label}</label>

    <div className="relative">
      <Field
        type={visible ? "text" : "password"}
        name={name}
        placeholder={placeholder}
        className="wd-input px-4 py-3 pr-11"
      />

      <button
        type="button"
        onClick={onToggle}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
        aria-label={`Toggle ${label.toLowerCase()} visibility`}
      >
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>

    <ErrorMessage
      name={name}
      component="div"
      className="mt-1 text-sm text-red-500"
    />
  </div>
);

const PasswordSettingsForm = ({ title, description, endpoint }) => {
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [visible, setVisible] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const toggleVisibility = (key) => {
    setVisible((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    if (!token) {
      showError("Token missing. Please login again.");
      setSubmitting(false);
      return;
    }

    try {
      await axios.put(`${API_BASE}${endpoint}`, values, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      showSuccess("Password changed successfully!");
      resetForm();
      setVisible({
        currentPassword: false,
        newPassword: false,
        confirmPassword: false,
      });
    } catch (err) {
      showError(err.response?.data?.message || "Password update failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 min-h-screen bg-[var(--wd-bg)] p-5 md:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <section className="wd-hero-banner rounded-[28px] p-6 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">
            Account Security
          </div>
          <h1 className="mt-2 text-3xl font-bold">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-200">
            {description}
          </p>
        </section>

        <div className="wd-card-lg p-6">
          <div className="mb-6 flex items-start gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#1E3A5F] text-white">
              <LockKeyhole size={18} />
            </div>

            <div>
              <div className="font-semibold text-slate-800">Update Password</div>
              <p className="mt-1 text-sm text-slate-500">
                Use at least 6 characters and avoid reusing your current password.
              </p>
            </div>
          </div>

          <Formik
            initialValues={{
              currentPassword: "",
              newPassword: "",
              confirmPassword: "",
            }}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting }) => (
              <Form className="space-y-5">
                <PasswordField
                  label="Current Password"
                  name="currentPassword"
                  visible={visible.currentPassword}
                  onToggle={() => toggleVisibility("currentPassword")}
                  placeholder="Enter your current password"
                />

                <PasswordField
                  label="New Password"
                  name="newPassword"
                  visible={visible.newPassword}
                  onToggle={() => toggleVisibility("newPassword")}
                  placeholder="Enter your new password"
                />

                <PasswordField
                  label="Confirm New Password"
                  name="confirmPassword"
                  visible={visible.confirmPassword}
                  onToggle={() => toggleVisibility("confirmPassword")}
                  placeholder="Re-enter your new password"
                />

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="wd-btn-primary px-6 py-3 text-sm disabled:opacity-60"
                  >
                    {isSubmitting ? "Saving..." : "Save Password"}
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </div>
  );
};

export default PasswordSettingsForm;
