import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";

const API_BASE = "http://localhost:8080/api";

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

  const ratingDistribution = useMemo(() => {
    const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

    data.reviews.forEach((review) => {
      const r = Number(review.rating);
      if (dist[r] !== undefined) dist[r] += 1;
    });

    return dist;
  }, [data.reviews]);

  if (loading) {
    return (
      <div className="flex-1 p-8 bg-gray-50 min-h-screen">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          Loading reviews...
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 bg-gray-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Owner Reviews</h1>
        <p className="text-sm text-slate-500 mt-1">
          See customer feedback for your vehicles
        </p>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 mb-6 text-rose-700">
          {error}
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <p className="text-sm text-slate-500 mb-2">Total Reviews</p>
          <p className="text-3xl font-bold text-slate-800">
            {data.totalReviews}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <p className="text-sm text-slate-500 mb-2">Average Rating</p>
          <div className="flex items-center gap-3">
            <p className="text-3xl font-bold text-slate-800">
              {data.averageRating || "0.0"}
            </p>
            <span className="text-amber-500 text-lg">★★★★★</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <p className="text-sm text-slate-500 mb-3">Rating Breakdown</p>
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((star) => (
              <div
                key={star}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-slate-600">{star} Star</span>
                <span className="font-semibold text-slate-800">
                  {ratingDistribution[star]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 mb-6">
        <input
          type="text"
          placeholder="Search by vehicle, customer, or comment"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
      </div>

      {/* Reviews list */}
      <div className="space-y-4">
        {filteredReviews.length > 0 ? (
          filteredReviews.map((review) => (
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
            </div>
          ))
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-10 text-center text-slate-500">
            No reviews found.
          </div>
        )}
      </div>
    </div>
  );
};

export default OwnerReviews;
