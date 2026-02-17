import React from "react";
import carImg1 from "../../../public/car/test2.jpg";

const VehicleCard = () => {
  const v = {
    name: "Toyota Land Cruiser",
    subtitle: "2022 Model • With Driver",
    rating: 4.8,
    reviews: 124,
    price: "NPR 8,500",
    badges: ["7 Seats", "Diesel", "Auto", "AC"],
    image: carImg1,
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden hover:shadow-lg transition w-[23%]">
      {/* Image */}
      <div className="h-44 w-full bg-slate-100 border-b border-slate-200">
        <img
          src={v.image}
          alt={v.name}
          className="h-full w-full object-cover"
        />
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col justify-between">
        <div>
          <h3 className="text-base font-semibold text-[#1E3A5F]">{v.name}</h3>
          <p className="mt-1 text-xs text-slate-500">{v.subtitle}</p>

          {/* Rating */}
          <div className="mt-2 text-sm font-semibold text-[#1E3A5F]">
            {v.rating}
            <span className="ml-1 text-xs text-slate-500">
              ({v.reviews} reviews)
            </span>
          </div>

          {/* Badges */}
          <div className="mt-3 flex flex-wrap gap-2">
            {v.badges.map((b) => (
              <span
                key={b}
                className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-medium text-slate-700"
              >
                {b}
              </span>
            ))}
          </div>
        </div>

        {/* Price + CTA */}
        <div className="mt-4">
          <div className="text-lg font-semibold text-[#1E3A5F]">
            {v.price}
            <span className="text-xs font-medium text-slate-500"> /day</span>
          </div>

          <button
            type="button"
            className="mt-3 w-full rounded-xl bg-[#1E3A5F] px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition"
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  );
};

export default VehicleCard;
