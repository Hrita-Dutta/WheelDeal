import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { Search, ShieldCheck, UserRound, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { showSuccess, showError } from "../../utils/toast";
import { AdminPanelShell, AdminSurface } from "../../components/common/AdminPanelShell";
import AdminSelect from "../../components/common/AdminSelect";
import DashboardPagination from "../../components/common/DashboardPagination";

const ITEMS_PER_PAGE = 10;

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
  const [currentPage, setCurrentPage] = useState(1);

  const fetchUsers = async (showRefreshToast = false) => {
    if (!token) {
      const msg = "Token missing. Please login again.";
      setError(msg);
      showError(msg);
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

      if (showRefreshToast) {
        showSuccess("Users refreshed");
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      setError(msg);
      showError(msg);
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
      const msg = "Token missing. Please login again.";
      setError(msg);
      showError(msg);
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

      showSuccess(`User marked as ${status}`);
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      setError(msg);
      showError(msg);
    } finally {
      setActionLoadingId(null);
    }
  };

  const displayUsers = useMemo(() => {
    return users.filter(
      (user) => String(user.role || "").toLowerCase() !== "admin",
    );
  }, [users]);

  useEffect(() => {
    setCurrentPage(1);
  }, [displayUsers.length, searchQuery, selectedType, selectedStatus, sortBy]);

  const totalPages = Math.max(1, Math.ceil(displayUsers.length / ITEMS_PER_PAGE));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return displayUsers.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [displayUsers, currentPage]);

  const summary = useMemo(() => {
    return {
      total: displayUsers.length,
      owners: displayUsers.filter((user) => user.role === "owner").length,
      customers: displayUsers.filter((user) => user.role === "customer").length,
      pending: displayUsers.filter((user) => user.status === "pending").length,
    };
  }, [displayUsers]);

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
    <AdminPanelShell
      title="Users Management"
      description="Manage owners and customers, monitor account status, and keep the marketplace user base healthy."
      eyebrow="Admin Accounts"
      stats={[
        { label: "Visible Users", value: summary.total },
        { label: "Owners", value: summary.owners },
        { label: "Customers", value: summary.customers },
        { label: "Pending Accounts", value: summary.pending },
      ]}
      actions={
        <button
          onClick={() => fetchUsers(true)}
          className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#1E3A5F] transition hover:bg-slate-100"
        >
          Refresh Accounts
        </button>
      }
    >

        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 text-slate-600 shadow-sm">
            Loading users...
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-700 shadow-sm">
            {error}
          </div>
        )}

        <AdminSurface className="p-6">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
            <div className="relative flex-1">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Search by name, email, phone"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-3 pl-11 pr-4 text-slate-700 outline-none focus:border-[#FF6D3A]"
              />
            </div>

            <AdminSelect
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
            >
              <option value="all">All Roles</option>
              <option value="owner">Owner</option>
              <option value="customer">Customer</option>
            </AdminSelect>

            <AdminSelect
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="deactivated">Deactivated</option>
            </AdminSelect>

            <AdminSelect
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="latest">Latest</option>
              <option value="oldest">Oldest</option>
              <option value="name_asc">Name A-Z</option>
              <option value="name_desc">Name Z-A</option>
            </AdminSelect>

            <button
              onClick={handleSearch}
              className="rounded-xl bg-[#FF6D3A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#f85a24]"
            >
              Search
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-700">
              Owners and customers only
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">
              Status management
            </span>
          </div>
        </AdminSurface>

        <AdminSurface className="overflow-hidden">
          <div className="border-b border-slate-200 px-6 py-5">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Owner and Customer Accounts
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Review account state, filter by role, and update access status.
                </p>
              </div>
              <div className="text-sm text-slate-500">
                Showing {displayUsers.length} user(s)
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-262">
              <thead>
                <tr className="border-b bg-slate-50 text-left">
                  <th className="px-6 py-4 text-sm font-medium text-gray-600">
                    Name
                  </th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-600">
                    Email
                  </th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-600">
                    Role
                  </th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-600">
                    Phone
                  </th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-600">
                    Joined
                  </th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-600">
                    Status
                  </th>
                  <th className="px-6 py-4 text-sm font-medium text-gray-600">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {displayUsers.length > 0 ? (
                  paginatedUsers.map((user) => (
                    <tr key={user.id} className="border-b last:border-b-0">
                      <td className="px-6 py-4">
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

                      <td className="px-6 py-4 text-gray-600 text-sm">
                        {user.email}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleStyle(
                            user.role,
                          )}`}
                        >
                          {user.role}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-gray-600 text-sm">
                        {user.phone || "-"}
                      </td>

                      <td className="px-6 py-4 text-gray-600 text-sm">
                        {formatJoinedDate(user.createdAt)}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(
                            user.status,
                          )}`}
                        >
                          {user.status}
                        </span>
                      </td>

                      <td className="px-6 py-4 align-top">
                        <div className="w-36">
                          <AdminSelect
                            value={String(user.status || "pending").toLowerCase()}
                            onChange={(e) =>
                              handleUserStatusChange(user.id, e.target.value)
                            }
                            disabled={actionLoadingId === user.id}
                            className="px-3 py-2 pr-9 text-sm"
                          >
                            <option value="active">Active</option>
                            <option value="pending">Pending</option>
                            <option value="deactivated">Deactivated</option>
                          </AdminSelect>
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
          <DashboardPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={displayUsers.length}
            pageSize={ITEMS_PER_PAGE}
            itemLabel="users"
          />
        </AdminSurface>
    </AdminPanelShell>
  );
};

export default UsersManagement;
