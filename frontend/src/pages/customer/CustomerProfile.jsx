import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { showSuccess, showError } from "../../utils/toast";
import { updateCurrentUser } from "../../features/auth/authSlice";
import uploadToCloudinary from "../../utils/uploadToClaudinary";
import {
  CustomerMetricCard,
  CustomerPanelShell,
  CustomerSurface,
} from "../../components/common/CustomerPanelShell";

const API_BASE = "http://localhost:8080/api";

const CustomerProfile = () => {
  const dispatch = useDispatch();
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [customer, setCustomer] = useState(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    image: "",
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState("");

  const fetchProfile = async () => {
    if (!token) {
      setError("Token missing. Please login again.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await axios.get(`${API_BASE}/customer/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = res.data.customer;
      setCustomer(data);
      setFormData({
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        email: data.email || "",
        phone: data.phone || "",
        image: data.image || "",
      });
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      const uploaded = await uploadToCloudinary(file, "profiles");
      setFormData((prev) => ({
        ...prev,
        image: uploaded.secureUrl,
      }));
      showSuccess("Profile photo uploaded");
    } catch (err) {
      showError(err.message || "Image upload failed");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      showError("Token missing. Please login again.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const res = await axios.put(`${API_BASE}/customer/profile`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setCustomer(res.data.customer);
      dispatch(updateCurrentUser(res.data.customer));
      showSuccess("Profile updated successfully");
    } catch (err) {
      showError(err.response?.data?.message || err.message);
    } finally {
      setSaving(false);
    }
  };

  const joinedDate = useMemo(() => {
    if (!customer?.createdAt) return "-";
    return new Date(customer.createdAt).toLocaleDateString();
  }, [customer]);

  if (loading) {
    return (
      <div className="flex-1 min-h-screen bg-[var(--wd-bg)] p-5 md:p-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          Loading profile...
        </div>
      </div>
    );
  }

  return (
    <CustomerPanelShell
      title="Customer Profile"
      description="View and update your customer account information."
      stats={[
        { label: "Customer ID", value: customer?.id || "-" },
        { label: "Account Status", value: customer?.status || "-" },
        { label: "Joined On", value: joinedDate },
      ]}
    >
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <CustomerMetricCard
          label="Role"
          value={customer?.role || "-"}
          detail="Your current customer access level."
        />
        <CustomerMetricCard
          label="Email"
          value={customer?.email || "-"}
          detail="Primary email used for bookings and notifications."
        />
        <CustomerMetricCard
          label="Phone"
          value={customer?.phone || "-"}
          detail="Used for booking contact and updates."
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <CustomerSurface
          title="Account Summary"
          description="Quick account details"
        >
          <div className="space-y-4 p-6">
            <SummaryItem label="Customer ID" value={customer?.id || "-"} />
            <SummaryItem
              label="Role"
              value={customer?.role || "-"}
              capitalize
            />
            <SummaryItem
              label="Status"
              value={customer?.status || "-"}
              capitalize
            />
            <SummaryItem label="Joined On" value={joinedDate} />
          </div>
        </CustomerSurface>

        <CustomerSurface
          title="Edit Profile"
          description="Keep your account details up to date"
          className="xl:col-span-2"
        >
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2"
          >
            <div className="md:col-span-2 flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              {formData.image ? (
                <img
                  src={formData.image}
                  alt="Profile"
                  className="h-20 w-20 rounded-full border border-slate-200 object-cover"
                />
              ) : (
                <div className="grid h-20 w-20 place-items-center rounded-full bg-[#1E3A5F] text-xl font-bold text-white">
                  {(formData.firstName?.[0] || "U").toUpperCase()}
                </div>
              )}

              <div>
                <label className="inline-flex cursor-pointer items-center rounded-xl bg-[#1E3A5F] px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">
                  {uploadingImage
                    ? "Uploading..."
                    : formData.image
                      ? "Change Photo"
                      : "Add Photo"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                    disabled={uploadingImage}
                  />
                </label>
                <p className="mt-2 text-xs text-slate-500">
                  JPG, PNG, or WebP profile photo
                </p>
              </div>
            </div>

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
                disabled={saving || uploadingImage}
                className="rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition-colors hover:bg-orange-600 disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : uploadingImage
                    ? "Uploading..."
                    : "Save Profile"}
              </button>
            </div>
          </form>
        </CustomerSurface>
      </div>
    </CustomerPanelShell>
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

export default CustomerProfile;
