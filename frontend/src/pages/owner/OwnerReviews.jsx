import React from "react";

const OwnerReviews = () => {
  const reviews = [
    {
      id: 1,
      customer: "Rahul Sharma",
      vehicle: "Toyota Fortuner",
      rating: 5,
      comment: "Amazing experience, very smooth ride!",
    },
  ];

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-slate-800">Reviews</h1>

      <div className="bg-white rounded-lg shadow-sm mt-6 p-6 space-y-4">
        {reviews.map((r) => (
          <div key={r.id} className="border-b pb-4">
            <p className="font-semibold text-slate-800">
              {r.customer} • {r.vehicle}
            </p>
            <p className="text-yellow-500">{"⭐".repeat(r.rating)}</p>
            <p className="text-gray-600 mt-2">{r.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OwnerReviews;
