import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";

const UsersManagement = () => {
  const nav = useNavigate();
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [sortBy, setSortBy] = useState("latest");

  const fetchUsers = async () => {
    if (!token) {
      setError("Token missing. Please login again.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await axios.get("http://localhost:8080/api/admin/users", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          q: searchQuery,
          role: selectedType,
          status: selectedStatus,
          sortBy,
        },
      });

      setUsers(res.data.users || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [selectedType, selectedStatus, sortBy]);

  const handleSearch = () => {
    fetchUsers();
  };

  const handleUserStatusChange = async (userId, status) => {
    if (!token) {
      setError("Token missing. Please login again.");
      return;
    }

    try {
      setActionLoadingId(userId);
      setError("");

      await axios.patch(
        `http://localhost:8080/api/admin/users/${userId}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setUsers((prev) =>
        prev.map((user) => (user.id === userId ? { ...user, status } : user)),
      );
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  const displayUsers = useMemo(() => users, [users]);

  const getRoleStyle = (role) => {
    switch (String(role || "").toLowerCase()) {
      case "owner":
        return "bg-blue-100 text-blue-700";
      case "admin":
        return "bg-violet-100 text-violet-700";
      default:
        return "bg-orange-100 text-orange-700";
    }
  };

  const getStatusStyle = (status) => {
    switch (String(status || "").toLowerCase()) {
      case "active":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "deactivated":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const formatJoinedDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString();
  };

  const getAvatarText = (firstName, lastName) => {
    const f = firstName?.[0] || "";
    const l = lastName?.[0] || "";
    return `${f}${l}`.toUpperCase();
  };

  const getAvatarColor = (role) => {
    switch (String(role || "").toLowerCase()) {
      case "owner":
        return "bg-orange-500";
      case "admin":
        return "bg-violet-500";
      default:
        return "bg-slate-700";
    }
  };

  return (
    <div className="flex-1 p-8 bg-gray-50 min-h-screen">
      <div className="flex items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Users Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            View and manage all platform users
          </p>
        </div>

        <button
          onClick={fetchUsers}
          className="px-4 py-2 border border-slate-300 rounded-lg bg-white hover:bg-slate-50 text-sm font-medium text-slate-700"
        >
          Refresh
        </button>
      </div>

      {loading && (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 mb-6 text-slate-600">
          Loading users...
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 shadow-sm mb-6 text-rose-700">
          {error}
        </div>
      )}

      {/* Search and Filter Bar */}
      <div className="bg-white rounded-xl p-6 mb-6 shadow-sm border border-slate-200">
        <div className="flex flex-col xl:flex-row items-stretch xl:items-center gap-4">
          <div className="flex-1 relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search by name, email, phone"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-700"
          >
            <option value="all">All Roles</option>
            <option value="admin">Admin</option>
            <option value="owner">Owner</option>
            <option value="customer">Customer</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-700"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="deactivated">Deactivated</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-700"
          >
            <option value="latest">Latest</option>
            <option value="oldest">Oldest</option>
            <option value="name_asc">Name A-Z</option>
            <option value="name_desc">Name Z-A</option>
          </select>

          <button
            onClick={handleSearch}
            className="px-6 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors"
          >
            Search
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="p-6">
          <h2 className="text-xl font-bold text-slate-800 mb-6">All Users</h2>

          <div className="overflow-x-auto">
            <table className="w-full min-w-262">
              <thead>
                <tr className="text-left border-b">
                  <th className="pb-4 text-sm font-medium text-gray-600">
                    Name
                  </th>
                  <th className="pb-4 text-sm font-medium text-gray-600">
                    Email
                  </th>
                  <th className="pb-4 text-sm font-medium text-gray-600">
                    Role
                  </th>
                  <th className="pb-4 text-sm font-medium text-gray-600">
                    Phone
                  </th>
                  <th className="pb-4 text-sm font-medium text-gray-600">
                    Joined
                  </th>
                  <th className="pb-4 text-sm font-medium text-gray-600">
                    Status
                  </th>
                  <th className="pb-4 text-sm font-medium text-gray-600">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {displayUsers.length > 0 ? (
                  displayUsers.map((user) => (
                    <tr key={user.id} className="border-b last:border-b-0">
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-full ${getAvatarColor(
                              user.role,
                            )} flex items-center justify-center text-white font-semibold text-sm`}
                          >
                            {getAvatarText(user.firstName, user.lastName)}
                          </div>

                          <button
                            onClick={() => nav(`/admin/users/${user.id}`)}
                            className="font-medium text-slate-700 hover:underline text-left"
                          >
                            {user.firstName} {user.lastName}
                          </button>
                        </div>
                      </td>

                      <td className="py-4 text-gray-600 text-sm">
                        {user.email}
                      </td>

                      <td className="py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleStyle(
                            user.role,
                          )}`}
                        >
                          {user.role}
                        </span>
                      </td>

                      <td className="py-4 text-gray-600 text-sm">
                        {user.phone || "-"}
                      </td>

                      <td className="py-4 text-gray-600 text-sm">
                        {formatJoinedDate(user.createdAt)}
                      </td>

                      <td className="py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(
                            user.status,
                          )}`}
                        >
                          {user.status}
                        </span>
                      </td>

                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              handleUserStatusChange(user.id, "active")
                            }
                            disabled={actionLoadingId === user.id}
                            className="px-3 py-1.5 rounded-lg bg-green-100 text-green-700 text-xs font-semibold hover:bg-green-200 disabled:opacity-60"
                          >
                            Active
                          </button>

                          <button
                            onClick={() =>
                              handleUserStatusChange(user.id, "pending")
                            }
                            disabled={actionLoadingId === user.id}
                            className="px-3 py-1.5 rounded-lg bg-yellow-100 text-yellow-700 text-xs font-semibold hover:bg-yellow-200 disabled:opacity-60"
                          >
                            Pending
                          </button>

                          <button
                            onClick={() =>
                              handleUserStatusChange(user.id, "deactivated")
                            }
                            disabled={actionLoadingId === user.id}
                            className="px-3 py-1.5 rounded-lg bg-red-100 text-red-700 text-xs font-semibold hover:bg-red-200 disabled:opacity-60"
                          >
                            Deactivate
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="py-10 text-center text-gray-500">
                      No users found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="px-6 py-4 border-t text-sm text-gray-600">
          Showing {displayUsers.length} user(s)
        </div>
      </div>
    </div>
  );
};

export default UsersManagement;
