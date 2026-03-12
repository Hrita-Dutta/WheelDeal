import React from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { showSuccess, showError } from "../../utils/toast.js";

const OwnerSettings = () => {
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const validationSchema = Yup.object({
    currentPassword: Yup.string().required("Current password is required"),
    newPassword: Yup.string()
      .min(6, "Password must be at least 6 characters")
      .required("New password is required"),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("newPassword")], "Passwords must match")
      .required("Confirm password is required"),
  });

  const initialValues = {
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  };

  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    try {
      const res = await axios.put(
        "http://localhost:8080/api/owner/change-password",
        values,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      showSuccess("Password changed successfully!");
      resetForm();
    } catch (err) {
      showError(err.response?.data?.message || "Password update failed");
    }

    setSubmitting(false);
  };

  return (
    <div className="flex-1 p-8 bg-gray-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Owner Settings</h1>
        <p className="text-sm text-slate-500 mt-1">
          Change your account password
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 max-w-xl">
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting, status }) => (
            <Form className="space-y-5">
              {status?.error && (
                <div className="bg-red-50 border border-red-200 p-3 rounded-lg text-red-600">
                  {status.error}
                </div>
              )}

              {status?.success && (
                <div className="bg-green-50 border border-green-200 p-3 rounded-lg text-green-700">
                  {status.success}
                </div>
              )}

              {/* Current Password */}
              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Current Password
                </label>
                <Field
                  type="password"
                  name="currentPassword"
                  className="w-full border px-4 py-2 rounded-lg"
                />
                <ErrorMessage
                  name="currentPassword"
                  component="div"
                  className="text-red-500 text-sm mt-1"
                />
              </div>

              {/* New Password */}
              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  New Password
                </label>
                <Field
                  type="password"
                  name="newPassword"
                  className="w-full border px-4 py-2 rounded-lg"
                />
                <ErrorMessage
                  name="newPassword"
                  component="div"
                  className="text-red-500 text-sm mt-1"
                />
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Confirm New Password
                </label>
                <Field
                  type="password"
                  name="confirmPassword"
                  className="w-full border px-4 py-2 rounded-lg"
                />
                <ErrorMessage
                  name="confirmPassword"
                  component="div"
                  className="text-red-500 text-sm mt-1"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
              >
                {isSubmitting ? "Saving..." : "Save Password"}
              </button>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default OwnerSettings;
