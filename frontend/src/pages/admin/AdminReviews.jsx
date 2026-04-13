import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { Search } from "lucide-react";
import { showError, showSuccess } from "../../utils/toast";
import {
  AdminPanelShell,
  AdminSurface,
} from "../../components/common/AdminPanelShell";
import AdminSelect from "../../components/common/AdminSelect";
import DashboardPagination from "../../components/common/DashboardPagination";

const API_BASE = "http://localhost:8080/api";
const ITEMS_PER_PAGE = 8;

const AdminReviews = () => {
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [reasonDrafts, setReasonDrafts] = useState({});

  const fetchReviews = async (showRefreshToast = false) => {
    if (!token) {
      const msg = "Token missing. Please login again.";
      setError(msg);
      if (showRefreshToast) showError(msg);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await axios.get(`${API_BASE}/admin/reviews`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const nextReviews = res.data.reviews || [];
      setReviews(nextReviews);
      setReasonDrafts(
        Object.fromEntries(
          nextReviews.map((review) => [review.id, review.moderationReason || ""]),
        ),
      );

      if (showRefreshToast) showSuccess("Reviews refreshed");
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      setError(msg);
      if (showRefreshToast) showError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const filteredReviews = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return reviews.filter((review) => {
      const moderationStatus = String(
        review.moderationStatus || "visible",
      ).toLowerCase();
      const matchesStatus =
        statusFilter === "all" ? true : moderationStatus === statusFilter;

      const matchesSearch = query
        ? [
            review.vehicle?.title,
            `${review.user?.firstName || ""} ${review.user?.lastName || ""}`.trim(),
            `${review.vehicle?.owner?.firstName || ""} ${review.vehicle?.owner?.lastName || ""}`.trim(),
            review.comment,
            review.ownerResponse,
          ]
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(query))
        : true;

      return matchesStatus && matchesSearch;
    });
  }, [reviews, searchQuery, statusFilter]);

  const summary = useMemo(() => {
    return {
      total: reviews.length,
      visible: reviews.filter(
        (review) =>
          String(review.moderationStatus || "visible").toLowerCase() ===
          "visible",
      ).length,
      hidden: reviews.filter(
        (review) =>
          String(review.moderationStatus || "").toLowerCase() === "hidden",
      ).length,
      withResponse: reviews.filter((review) => !!review.ownerResponse).length,
    };
  }, [reviews]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filteredReviews.length, searchQuery, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredReviews.length / ITEMS_PER_PAGE),
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedReviews = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredReviews.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredReviews, currentPage]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchReviews(true);
  };

  const handleReasonChange = (reviewId, value) => {
    setReasonDrafts((prev) => ({
      ...prev,
      [reviewId]: value,
    }));
  };

  const handleModeration = async (reviewId, moderationStatus) => {
    try {
      setActionLoadingId(reviewId);

      const res = await axios.patch(
        `${API_BASE}/admin/reviews/${reviewId}/moderation`,
        {
          moderationStatus,
          moderationReason: String(reasonDrafts[reviewId] || "").trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const updated = res.data.review;
      setReviews((prev) =>
        prev.map((review) => (review.id === updated.id ? updated : review)),
      );
      showSuccess(
        moderationStatus === "hidden" ? "Review hidden" : "Review restored",
      );
    } catch (err) {
      showError(err.response?.data?.message || err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <AdminPanelShell
      title="Review Moderation"
      description="Review customer feedback, hide inappropriate content, and keep public reviews trustworthy."
      eyebrow="Admin Moderation"
      stats={[
        { label: "Total Reviews", value: summary.total },
        { label: "Visible", value: summary.visible },
        { label: "Hidden", value: summary.hidden },
        { label: "Owner Responses", value: summary.withResponse },
      ]}
      actions={
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#1E3A5F] transition hover:bg-slate-100 disabled:opacity-60"
        >
          {refreshing ? "Refreshing..." : "Refresh Reviews"}
        </button>
      }
    >
      {loading && !refreshing ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-slate-600 shadow-sm">
          Loading reviews...
        </div>
      ) : null}

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-700 shadow-sm">
          {error}
        </div>
      ) : null}

      <AdminSurface className="p-6">
        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="relative flex-1">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search by vehicle, customer, owner, or review text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-3 pl-11 pr-4 text-slate-700 outline-none focus:border-[#FF6D3A]"
            />
          </div>

          <div className="lg:w-56">
            <AdminSelect
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Reviews</option>
              <option value="visible">Visible</option>
              <option value="hidden">Hidden</option>
            </AdminSelect>
          </div>
        </div>
      </AdminSurface>

      <AdminSurface
        title="Moderation Queue"
        description="Hide reviews that should not be shown publicly, or restore them when appropriate."
      >
        <div className="space-y-4 p-6">
          {paginatedReviews.length > 0 ? (
            paginatedReviews.map((review) => {
              const isHidden =
                String(review.moderationStatus || "visible").toLowerCase() ===
                "hidden";

              return (
                <div
                  key={review.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
                          Review #{review.id}
                        </span>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            isHidden
                              ? "bg-rose-100 text-rose-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {isHidden ? "Hidden" : "Visible"}
                        </span>
                        {review.ownerResponse ? (
                          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                            Owner Replied
                          </span>
                        ) : null}
                      </div>

                      <div className="mt-3 text-lg font-bold text-slate-800">
                        {review.vehicle?.title || "Vehicle"}
                      </div>
                      <div className="mt-1 text-sm text-slate-500">
                        Customer: {review.user?.firstName} {review.user?.lastName}
                      </div>
                      <div className="mt-1 text-sm text-slate-500">
                        Owner: {review.vehicle?.owner?.firstName}{" "}
                        {review.vehicle?.owner?.lastName}
                      </div>
                      <div className="mt-1 text-sm text-slate-500">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="text-amber-500 text-lg font-semibold">
                      {"★".repeat(Number(review.rating || 0))}
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                    {review.comment?.trim()
                      ? review.comment
                      : "No comment provided."}
                  </div>

                  {review.ownerResponse ? (
                    <div className="mt-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
                      <div className="font-semibold">Owner Response</div>
                      <div className="mt-1 whitespace-pre-wrap">
                        {review.ownerResponse}
                      </div>
                    </div>
                  ) : null}

                  <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_auto]">
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-600">
                        Moderation Reason
                      </label>
                      <textarea
                        rows="3"
                        value={reasonDrafts[review.id] || ""}
                        onChange={(e) =>
                          handleReasonChange(review.id, e.target.value)
                        }
                        placeholder={
                          isHidden
                            ? "Explain why this review is hidden"
                            : "Optional note when restoring or updating status"
                        }
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-[#FF6D3A] focus:bg-white"
                      />
                      {review.moderator ? (
                        <div className="mt-2 text-xs text-slate-500">
                          Last moderated by {review.moderator.firstName}{" "}
                          {review.moderator.lastName}
                          {review.moderatedAt
                            ? ` on ${new Date(review.moderatedAt).toLocaleDateString()}`
                            : ""}
                        </div>
                      ) : null}
                    </div>

                    <div className="flex flex-col gap-2 lg:w-40">
                      {isHidden ? (
                        <button
                          type="button"
                          onClick={() => handleModeration(review.id, "visible")}
                          disabled={actionLoadingId === review.id}
                          className="rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                        >
                          {actionLoadingId === review.id ? "Saving..." : "Restore"}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleModeration(review.id, "hidden")}
                          disabled={actionLoadingId === review.id}
                          className="rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                        >
                          {actionLoadingId === review.id ? "Saving..." : "Hide"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
              No reviews found for the current filters.
            </div>
          )}
        </div>

        <DashboardPagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          totalItems={filteredReviews.length}
          pageSize={ITEMS_PER_PAGE}
          itemLabel="reviews"
        />
      </AdminSurface>
    </AdminPanelShell>
  );
};

export default AdminReviews;
