import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";

const UserDetails = () => {
  const { id } = useParams();
  const nav = useNavigate();

  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchUser = async () => {
    if (!token) {
      setError("Token missing. Please login again.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await axios.get(
        `http://localhost:8080/api/admin/users/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setUser(res.data.user);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [id]);

  const handleStatusChange = async (status) => {
    if (!token) {
      setError("Token missing. Please login again.");
      return;
    }

    try {
      setStatusLoading(true);
      setError("");

      const res = await axios.patch(
        `http://localhost:8080/api/admin/users/${id}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setUser(res.data.user);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setStatusLoading(false);
    }
  };

  const roleClass = useMemo(() => {
    switch (String(user?.role || "").toLowerCase()) {
      case "owner":
        return "bg-blue-100 text-blue-700";
      case "admin":
        return "bg-violet-100 text-violet-700";
      default:
        return "bg-orange-100 text-orange-700";
    }
  }, [user]);

  const statusClass = useMemo(() => {
    switch (String(user?.status || "").toLowerCase()) {
      case "active":
        return "bg-green-500 text-white";
      case "pending":
        return "bg-yellow-500 text-white";
      case "deactivated":
        return "bg-red-500 text-white";
      default:
        return "bg-slate-500 text-white";
    }
  }, [user]);

  const avatarText = useMemo(() => {
    const first = user?.firstName?.[0] || "";
    const last = user?.lastName?.[0] || "";
    return `${first}${last}`.toUpperCase();
  }, [user]);

  const avatarColor = useMemo(() => {
    switch (String(user?.role || "").toLowerCase()) {
      case "owner":
        return "bg-orange-500";
      case "admin":
        return "bg-violet-500";
      default:
        return "bg-slate-700";
    }
  }, [user]);

  const fullName = useMemo(() => {
    if (!user) return "";
    return `${user.firstName || ""} ${user.lastName || ""}`.trim();
  }, [user]);

  const joinedDate = useMemo(() => {
    if (!user?.createdAt) return "-";
    return new Date(user.createdAt).toLocaleDateString();
  }, [user]);

  const updatedDate = useMemo(() => {
    if (!user?.updatedAt) return "-";
    return new Date(user.updatedAt).toLocaleString();
  }, [user]);

  if (loading) {
    return (
      <div className="flex-1 p-8 bg-gray-50 min-h-screen">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          Loading user details...
        </div>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="flex-1 p-8 bg-gray-50 min-h-screen">
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-rose-700">
          {error}
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex-1 p-8 bg-gray-50 min-h-screen">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          User not found.
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 bg-gray-50 min-h-screen">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <button
            type="button"
            onClick={() => nav(-1)}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 mb-4"
          >
            <ArrowLeft size={18} />
            <span className="text-sm font-semibold">Back</span>
          </button>

          <h1 className="text-3xl font-bold text-slate-800">User Details</h1>
          <p className="text-sm text-slate-500 mt-1">
            Full user information and account status management
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 mb-6 text-rose-700">
          {error}
        </div>
      )}

      {/* Top profile card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 mb-6">
        <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-8">
          <div className="flex items-start gap-6">
            <div
              className={`w-24 h-24 rounded-full ${avatarColor} flex items-center justify-center text-white font-bold text-3xl shrink-0`}
            >
              {avatarText}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <h2 className="text-3xl font-bold text-slate-800">
                  {fullName || "-"}
                </h2>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${roleClass}`}
                >
                  {user.role}
                </span>
              </div>

              <p className="text-slate-600 mb-1">User ID: #{user.id}</p>
              <p className="text-slate-600">Joined: {joinedDate}</p>

              <div className="mt-4">
                <span
                  className={`px-4 py-1.5 rounded-full text-sm font-medium ${statusClass}`}
                >
                  {user.status}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => handleStatusChange("active")}
              disabled={statusLoading}
              className="px-5 py-2 rounded-lg border border-green-300 bg-green-50 text-green-700 hover:bg-green-100 transition-colors disabled:opacity-60"
            >
              Set Active
            </button>

            <button
              onClick={() => handleStatusChange("pending")}
              disabled={statusLoading}
              className="px-5 py-2 rounded-lg border border-yellow-300 bg-yellow-50 text-yellow-700 hover:bg-yellow-100 transition-colors disabled:opacity-60"
            >
              Set Pending
            </button>

            <button
              onClick={() => handleStatusChange("deactivated")}
              disabled={statusLoading}
              className="px-5 py-2 rounded-lg border border-red-300 bg-red-50 text-red-600 hover:bg-red-100 transition-colors disabled:opacity-60"
            >
              Deactivate
            </button>
          </div>
        </div>
      </div>

      {/* Details grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Basic Information */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-xl font-bold text-slate-800 mb-6">
            Basic Information
          </h3>

          <div className="grid grid-cols-1 gap-4">
            <Field label="First Name" value={user.firstName} />
            <Field label="Last Name" value={user.lastName} />
            <Field label="Email" value={user.email} />
            <Field label="Phone" value={user.phone} />
            <Field label="Role" value={user.role} capitalize />
            <Field label="Status" value={user.status} capitalize />
          </div>
        </div>

        {/* Account Information */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-xl font-bold text-slate-800 mb-6">
            {user.role === "owner"
              ? "Owner Information"
              : "Account Information"}
          </h3>

          <div className="grid grid-cols-1 gap-4">
            <Field label="User ID" value={user.id} />
            <Field label="Joined On" value={joinedDate} />
            <Field label="Last Updated" value={updatedDate} />

            {user.role === "owner" && (
              <>
                <Field
                  label="License Number"
                  value={user.licenseNumber || "Not provided"}
                />
                <Field label="Address" value={user.address || "Not provided"} />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const Field = ({ label, value, capitalize = false }) => {
  return (
    <div>
      <label className="block text-sm text-slate-500 mb-1">{label}</label>
      <div
        className={`w-full px-4 py-3 border border-slate-200 rounded-xl bg-slate-50 text-slate-700 ${
          capitalize ? "capitalize" : ""
        }`}
      >
        {value || "-"}
      </div>
    </div>
  );
};

export default UserDetails;
