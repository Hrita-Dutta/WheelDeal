import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { showSuccess, showError } from "../../utils/toast";

const API_BASE = "http://localhost:8080/api";

const AdminProfile = () => {
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [admin, setAdmin] = useState(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setPageError("");

      const res = await axios.get(`${API_BASE}/admin/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = res.data.admin;
      setAdmin(data);
      setFormData({
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        email: data.email || "",
        phone: data.phone || "",
      });
    } catch (err) {
      setPageError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      setPageError("Token missing. Please login again.");
      setLoading(false);
      return;
    }

    fetchProfile();
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setPageError("");

      const res = await axios.put(`${API_BASE}/admin/profile`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setAdmin(res.data.admin);
      showSuccess("Admin profile updated successfully!");
    } catch (err) {
      showError(err.response?.data?.message || "Profile update failed");
    } finally {
      setSaving(false);
    }
  };

  const joinedDate = useMemo(() => {
    if (!admin?.createdAt) return "-";
    return new Date(admin.createdAt).toLocaleDateString();
  }, [admin]);

  if (loading) {
    return (
      <div className="flex-1 p-8 bg-gray-50 min-h-screen">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          Loading admin profile...
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 bg-gray-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Admin Profile</h1>
        <p className="text-sm text-slate-500 mt-1">
          View and update your admin account information
        </p>
      </div>

      {pageError && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 mb-6 text-rose-700">
          {pageError}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-xl font-bold text-slate-800 mb-6">
            Account Summary
          </h2>

          <div className="space-y-4">
            <SummaryItem label="Admin ID" value={admin?.id || "-"} />
            <SummaryItem label="Role" value={admin?.role || "-"} capitalize />
            <SummaryItem
              label="Status"
              value={admin?.status || "-"}
              capitalize
            />
            <SummaryItem label="Joined On" value={joinedDate} />
          </div>
        </div>

        <div className="xl:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-xl font-bold text-slate-800 mb-6">
            Edit Profile
          </h2>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-5"
          >
            <InputField
              label="First Name"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
            />

            <InputField
              label="Last Name"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
            />

            <InputField
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
            />

            <InputField
              label="Phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
            />

            <div className="md:col-span-2 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 bg-orange-500 text-white rounded-xl font-semibold hover:bg-orange-600 transition-colors disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Profile"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const InputField = ({ label, name, value, onChange, type = "text" }) => {
  return (
    <div>
      <label className="block text-sm text-slate-500 mb-1">{label}</label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        className="w-full px-4 py-3 border border-slate-300 rounded-xl bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500"
      />
    </div>
  );
};

const SummaryItem = ({ label, value, capitalize = false }) => {
  return (
    <div>
      <p className="text-sm text-slate-500">{label}</p>
      <p
        className={`font-semibold text-slate-800 mt-1 ${capitalize ? "capitalize" : ""}`}
      >
        {value}
      </p>
    </div>
  );
};

export default AdminProfile;
