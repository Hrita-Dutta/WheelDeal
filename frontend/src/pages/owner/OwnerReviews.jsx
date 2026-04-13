import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { showError, showSuccess } from "../../utils/toast";
import {
  OwnerPanelShell,
  OwnerSurface,
} from "../../components/common/OwnerPanelShell";
import DashboardPagination from "../../components/common/DashboardPagination";

const API_BASE = "http://localhost:8080/api";
const ITEMS_PER_PAGE = 8;

const OwnerReviews = () => {
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [data, setData] = useState({
    totalReviews: 0,
    averageRating: 0,
    reviews: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [responseDrafts, setResponseDrafts] = useState({});

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await axios.get(`${API_BASE}/owner/reviews`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setData({
        totalReviews: res.data.totalReviews || 0,
        averageRating: res.data.averageRating || 0,
        reviews: res.data.reviews || [],
      });
      setResponseDrafts(
        Object.fromEntries(
          (res.data.reviews || []).map((review) => [
            review.id,
            review.ownerResponse || "",
          ]),
        ),
      );
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      setError("Token missing. Please login again.");
      setLoading(false);
      return;
    }

    fetchReviews();
  }, []);

  const filteredReviews = useMemo(() => {
    const q = search.trim().toLowerCase();

    if (!q) return data.reviews;

    return data.reviews.filter((review) => {
      const vehicleTitle = review.vehicle?.title || "";
      const customerName = `${review.user?.firstName || ""} ${review.user?.lastName || ""}`;
      const comment = review.comment || "";

      return [vehicleTitle, customerName, comment]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [data.reviews, search]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filteredReviews.length, search]);

  const totalPages = Math.max(1, Math.ceil(filteredReviews.length / ITEMS_PER_PAGE));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedReviews = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredReviews.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredReviews, currentPage]);

  const moderationCounts = useMemo(() => {
    return {
      visible: data.reviews.filter(
        (review) =>
          String(review.moderationStatus || "visible").toLowerCase() ===
          "visible",
      ).length,
      hidden: data.reviews.filter(
        (review) =>
          String(review.moderationStatus || "").toLowerCase() === "hidden",
      ).length,
    };
  }, [data.reviews]);

  const handleResponseChange = (reviewId, value) => {
    setResponseDrafts((prev) => ({
      ...prev,
      [reviewId]: value,
    }));
  };

  const handleSaveResponse = async (reviewId) => {
    try {
      setActionLoadingId(reviewId);

      await axios.patch(
        `${API_BASE}/reviews/${reviewId}/response`,
        { ownerResponse: String(responseDrafts[reviewId] || "").trim() },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      showSuccess("Owner response saved");
      await fetchReviews();
    } catch (err) {
      showError(err.response?.data?.message || err.message);
    } finally {
      setActionLoadingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 p-5 md:p-8 bg-[var(--wd-bg)] min-h-screen">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          Loading reviews...
        </div>
      </div>
    );
  }

  return (
    <OwnerPanelShell
      title="Owner Reviews"
      description="See customer feedback across your vehicles and monitor rating quality over time."
      eyebrow="Owner Reviews"
      stats={[
        { label: "Total Reviews", value: data.totalReviews },
        { label: "Average Rating", value: data.averageRating || "0.0" },
        { label: "Visible Reviews", value: moderationCounts.visible },
        { label: "Hidden Reviews", value: moderationCounts.hidden },
      ]}
    >

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 mb-6 text-rose-700">
          {error}
        </div>
      )}
      <OwnerSurface
        title="Find Reviews"
        description="Search by vehicle, customer, or review comment."
        className="p-4"
      >
        <input
          type="text"
          placeholder="Search by vehicle, customer, or comment"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
      </OwnerSurface>

      <OwnerSurface
        title="Review Feed"
        description="Latest customer comments and rating details for your vehicles."
      >
      <div className="space-y-4 p-6">
        {filteredReviews.length > 0 ? (
          paginatedReviews.map((review) => (
            <div
              key={review.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6"
            >
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                <div className="flex items-start gap-4">
                  <img
                    src={
                      review.vehicle?.imageUrl ||
                      "https://via.placeholder.com/96x72?text=Vehicle"
                    }
                    alt={review.vehicle?.title || "Vehicle"}
                    className="w-24 h-18 rounded-xl object-cover border border-slate-200"
                  />

                  <div>
                    <h3 className="text-lg font-bold text-slate-800">
                      {review.vehicle?.title || "Vehicle"}
                    </h3>

                    <p className="text-sm text-slate-500 mt-1">
                      Reviewed by {review.user?.firstName}{" "}
                      {review.user?.lastName}
                    </p>

                    <p className="text-xs text-slate-400 mt-1">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                      <span
                        className={`rounded-full px-3 py-1 ${
                          String(
                            review.moderationStatus || "visible",
                          ).toLowerCase() === "hidden"
                            ? "bg-rose-100 text-rose-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {String(
                          review.moderationStatus || "visible",
                        ).toLowerCase() === "hidden"
                          ? "Hidden by Admin"
                          : "Visible to Customers"}
                      </span>
                      {review.ownerRespondedAt ? (
                        <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-700">
                          Replied
                        </span>
                      ) : null}
                    </div>

                    {review.booking && (
                      <p className="text-xs text-slate-500 mt-2">
                        Booking #{review.booking.id} •{" "}
                        {review.booking.startDate} → {review.booking.endDate}
                      </p>
                    )}
                  </div>
                </div>

                <div className="text-amber-500 text-lg font-semibold">
                  {"★".repeat(Number(review.rating || 0))}
                </div>
              </div>

              <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700">
                {review.comment?.trim()
                  ? review.comment
                  : "No comment provided."}
              </div>

              {review.moderationReason ? (
                <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                  <div className="font-semibold">Moderation Note</div>
                  <div className="mt-1">{review.moderationReason}</div>
                </div>
              ) : null}

              {review.ownerResponse ? (
                <div className="mt-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
                  <div className="font-semibold">Your Response</div>
                  <div className="mt-1 whitespace-pre-wrap">
                    {review.ownerResponse}
                  </div>
                </div>
              ) : null}

              <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
                <label className="mb-2 block text-xs font-semibold text-slate-600">
                  Owner Response
                </label>
                <textarea
                  rows="3"
                  value={responseDrafts[review.id] || ""}
                  onChange={(e) =>
                    handleResponseChange(review.id, e.target.value)
                  }
                  placeholder="Reply to the customer's feedback"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-orange-500 focus:bg-white"
                />
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="text-xs text-slate-500">
                    Customers will see this response while the review remains
                    visible.
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSaveResponse(review.id)}
                    disabled={actionLoadingId === review.id}
                    className="rounded-xl bg-[#1E3A5F] px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                  >
                    {actionLoadingId === review.id
                      ? "Saving..."
                      : review.ownerResponse
                        ? "Update Response"
                        : "Post Response"}
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-10 text-center text-slate-500">
            No reviews found.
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
      </OwnerSurface>
    </OwnerPanelShell>
  );
};

export default OwnerReviews;
