import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";

const VehicleCard = ({ vehicle }) => {
  const nav = useNavigate();

  const image = useMemo(() => {
    const arr = Array.isArray(vehicle?.imageUrls) ? vehicle.imageUrls : [];
    return arr.find(Boolean) || vehicle?.imageUrl || null;
  }, [vehicle]);

  const title =
    vehicle?.title || `${vehicle?.brand || ""} ${vehicle?.model || ""}`.trim();

  const status = vehicle?.availabilityStatus || "available";

  // Future Review Section
  const rating = vehicle?.rating || 0;
  const reviewCount = vehicle?.reviewCount || 0;

  // Driver option display
  const driverLabel =
    vehicle?.driverOption === "with_driver"
      ? "With Driver"
      : vehicle?.driverOption === "self_drive"
        ? "Self Drive"
        : vehicle?.driverOption === "both"
          ? "Driver / Self"
          : null;

  const badges = [
    vehicle?.seats ? `${vehicle.seats} Seats` : null,
    vehicle?.fuelType ? String(vehicle.fuelType).toUpperCase() : null,
    vehicle?.transmission ? String(vehicle.transmission).toUpperCase() : null,
  ].filter(Boolean);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden hover:shadow-lg transition flex flex-col h-full">
      {/* Image */}
      <div className="relative h-44 w-full bg-slate-100 border-b border-slate-200 overflow-hidden">
        {/* Status Badge */}
        <div
          className={`absolute top-3 right-3 z-10 px-3 py-1 text-[11px] font-semibold rounded-full shadow-sm
            ${
              status === "available"
                ? "bg-emerald-500 text-white"
                : "bg-slate-700 text-white"
            }`}
        >
          {status === "available" ? "Available" : "Unavailable"}
        </div>

        {image ? (
          <img
            src={image}
            alt={title}
            className="h-full w-full object-cover hover:scale-105 transition duration-300"
          />
        ) : (
          <div className="h-full w-full grid place-items-center text-xs text-slate-400">
            No image
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <div>
          <h3 className="text-base font-semibold text-[#1E3A5F] line-clamp-1">
            {title}
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            {vehicle?.year ? `${vehicle.year} Model • ` : ""}
            {vehicle?.vehicleType ? vehicle.vehicleType.toUpperCase() : ""}
          </p>

          {/* Driver Option Badge */}
          {driverLabel && (
            <div className="mt-2">
              <span className="inline-block rounded-full bg-[#1E3A5F]/10 px-3 py-1 text-[11px] font-semibold text-[#1E3A5F]">
                {driverLabel}
              </span>
            </div>
          )}

          {/* Review Section */}
          <div className="mt-2 flex items-center gap-2 text-sm">
            {reviewCount > 0 ? (
              <>
                <span className="text-amber-500">
                  {"★".repeat(Math.round(rating))}
                </span>
                <span className="font-semibold text-[#1E3A5F]">
                  {rating.toFixed(1)}
                </span>
                <span className="text-xs text-slate-500">
                  ({reviewCount} reviews)
                </span>
              </>
            ) : (
              <span className="text-xs text-slate-400">No reviews yet</span>
            )}
          </div>

          {/* Spec Badges */}
          {badges.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {badges.map((b) => (
                <span
                  key={b}
                  className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-medium text-slate-700"
                >
                  {b}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Section */}
        <div className="mt-auto pt-4">
          <div className="text-lg font-semibold text-[#1E3A5F]">
            NPR {Number(vehicle?.dailyRate || 0).toLocaleString()}
            <span className="text-xs font-medium text-slate-500"> /day</span>
          </div>

          <button
            type="button"
            onClick={() => nav(`/vehicles/${vehicle.id}`)}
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
