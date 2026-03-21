import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { showSuccess, showError } from "../../utils/toast";

const API_BASE = "http://localhost:8080/api";

const categoryConfig = {
  tour: {
    label: "Tour",
    color: "bg-blue-500/85",
  },
  wedding: {
    label: "Wedding",
    color: "bg-pink-500/85",
  },
  luxury: {
    label: "Luxury",
    color: "bg-purple-500/85",
  },
  economy: {
    label: "Economy",
    color: "bg-gray-600/85",
  },
  electric: {
    label: "Electric",
    color: "bg-green-500/85",
  },
  with_driver: {
    label: "With Driver",
    color: "bg-orange-500/85",
  },
};

const VehicleCard = ({ vehicle }) => {
  const nav = useNavigate();

  const tokenFromRedux = useSelector((state) => state.auth.token);
  const userFromRedux = useSelector((state) => state.auth.user);

  const token = tokenFromRedux || localStorage.getItem("token");

  const storedUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }, []);

  const role = userFromRedux?.role || storedUser?.role || null;

  const [isFavorite, setIsFavorite] = useState(Boolean(vehicle?.isFavorite));
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [favoriteInitialized, setFavoriteInitialized] = useState(false);

  useEffect(() => {
    setIsFavorite(Boolean(vehicle?.isFavorite));
  }, [vehicle?.isFavorite]);

  useEffect(() => {
    const fetchFavoriteStatus = async () => {
      if (!token || role !== "customer" || !vehicle?.id) {
        setFavoriteInitialized(true);
        return;
      }

      // if parent already passed isFavorite true, trust it
      if (vehicle?.isFavorite === true) {
        setIsFavorite(true);
        setFavoriteInitialized(true);
        return;
      }

      try {
        const res = await axios.get(`${API_BASE}/favorites`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const favorites = res.data?.favorites || [];
        const exists = favorites.some(
          (fav) =>
            Number(fav.vehicleId) === Number(vehicle.id) ||
            Number(fav.vehicle?.id) === Number(vehicle.id),
        );

        setIsFavorite(exists);
      } catch (err) {
        // don't block UI if this fails
      } finally {
        setFavoriteInitialized(true);
      }
    };

    fetchFavoriteStatus();
  }, [token, role, vehicle?.id, vehicle?.isFavorite]);

  const image = useMemo(() => {
    const arr = Array.isArray(vehicle?.imageUrls) ? vehicle.imageUrls : [];
    return arr.find(Boolean) || vehicle?.imageUrl || null;
  }, [vehicle]);

  const title =
    vehicle?.title || `${vehicle?.brand || ""} ${vehicle?.model || ""}`.trim();

  const status = vehicle?.availabilityStatus || "available";

  const category = vehicle?.category
    ? categoryConfig[vehicle.category] || {
        label: String(vehicle.category).replace(/_/g, " "),
        color: "bg-slate-700/85",
      }
    : null;

  const rating = Number(vehicle?.rating || 0);
  const reviewCount = Number(vehicle?.reviewCount || 0);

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

  const handleToggleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!token) {
      showError("Please login first");
      nav("/login");
      return;
    }

    if (role !== "customer") {
      showError("Only customers can use favorites");
      return;
    }

    try {
      setFavoriteLoading(true);

      const previous = isFavorite;
      setIsFavorite(!previous);

      const res = await axios.post(
        `${API_BASE}/favorites/toggle`,
        { vehicleId: vehicle.id },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      showSuccess(res.data?.message || "Favorites updated");
    } catch (err) {
      setIsFavorite((prev) => !prev);
      showError(err.response?.data?.message || "Failed to update favorites");
    } finally {
      setFavoriteLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden hover:shadow-lg transition flex flex-col h-full">
      {/* Image */}
      <div className="relative h-44 w-full bg-slate-100 border-b border-slate-200 overflow-hidden">
        {/* Category Badge */}
        {category && (
          <div
            className={`absolute top-3 left-3 z-10 px-3 py-1 text-[11px] font-semibold rounded-full text-white shadow-sm backdrop-blur-sm ${category.color}`}
          >
            {category.label}
          </div>
        )}

        {/* Availability Badge */}
        <div
          className={`absolute top-3 right-3 z-10 px-3 py-1 text-[11px] font-semibold rounded-full shadow-sm backdrop-blur-sm ${
            status === "available"
              ? "bg-emerald-500/85 text-white"
              : "bg-slate-700/85 text-white"
          }`}
        >
          {status === "available" ? "Available" : "Unavailable"}
        </div>

        {/* Favorite Button bottom-left */}
        {role === "customer" && (
          <button
            type="button"
            onClick={handleToggleFavorite}
            disabled={favoriteLoading || !favoriteInitialized}
            className="absolute bottom-3 left-3 z-10 h-9 w-9 rounded-full bg-white/85 backdrop-blur-sm shadow-md flex items-center justify-center hover:bg-white transition disabled:opacity-60"
            title={isFavorite ? "Remove from favorites" : "Add to favorites"}
          >
            {isFavorite ? (
              <FaHeart className="text-rose-500 text-sm" />
            ) : (
              <FaRegHeart className="text-slate-700 text-sm" />
            )}
          </button>
        )}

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

          {/* Driver Option */}
          {driverLabel && (
            <div className="mt-2">
              <span className="inline-block rounded-full bg-[#1E3A5F]/10 px-3 py-1 text-[11px] font-semibold text-[#1E3A5F]">
                {driverLabel}
              </span>
            </div>
          )}

          {/* Reviews */}
          <div className="mt-2 flex items-center gap-2 text-sm">
            {reviewCount > 0 ? (
              <>
                <span className="text-amber-500">
                  {"★".repeat(Math.max(1, Math.round(rating)))}
                </span>
                <span className="font-semibold text-[#1E3A5F]">
                  {rating.toFixed(1)}
                </span>
                <span className="text-xs text-slate-500">
                  ({reviewCount} review{reviewCount > 1 ? "s" : ""})
                </span>
              </>
            ) : (
              <span className="text-xs text-slate-400">No reviews yet</span>
            )}
          </div>

          {/* Spec badges */}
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

        {/* Bottom section */}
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
