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

const VehicleCard = ({ vehicle, onFavoriteChange }) => {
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
  const isNewListing = useMemo(() => {
    const createdAt = vehicle?.createdAt;
    if (!createdAt) return false;

    const createdTime = new Date(createdAt).getTime();
    if (Number.isNaN(createdTime)) return false;

    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    return Date.now() - createdTime <= sevenDaysMs;
  }, [vehicle?.createdAt]);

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

  const locationLabel = [vehicle?.city, vehicle?.pickupAddress]
    .filter(Boolean)
    .join(", ");

  const secondaryTags = Array.isArray(vehicle?.tags)
    ? vehicle.tags
        .filter(Boolean)
        .slice(0, 2)
        .map((tag) =>
          String(tag)
            .replace(/_/g, " ")
            .replace(/\b\w/g, (char) => char.toUpperCase()),
        )
    : [];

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

      if (typeof onFavoriteChange === "function") {
        onFavoriteChange({
          vehicleId: vehicle.id,
          isFavorite: Boolean(res.data?.isFavorite),
        });
      }

      showSuccess(res.data?.message || "Favorites updated");
    } catch (err) {
      setIsFavorite((prev) => !prev);
      showError(err.response?.data?.message || "Failed to update favorites");
    } finally {
      setFavoriteLoading(false);
    }
  };

  return (
    <div className="wd-card group flex h-full flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative h-44 w-full overflow-hidden bg-[var(--wd-surface-muted)]">
        {image ? (
          <img
            src={image}
            alt={title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="h-full w-full grid place-items-center text-xs text-slate-400">
            No image
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />

        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <div className="flex flex-wrap gap-2">
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm ${
                status === "available"
                  ? "bg-white/95 text-emerald-700"
                  : "bg-slate-900/82 text-white"
              }`}
            >
              {status === "available" ? "Available" : "Unavailable"}
            </span>

            {isNewListing && (
              <span className="rounded-full bg-[var(--wd-accent)] px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
                New
              </span>
            )}
          </div>

          {role === "customer" && (
            <button
              type="button"
              onClick={handleToggleFavorite}
              disabled={favoriteLoading || !favoriteInitialized}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/92 text-[var(--wd-primary)] shadow-sm transition hover:bg-white disabled:opacity-60"
              title={isFavorite ? "Remove from favorites" : "Add to favorites"}
            >
              {isFavorite ? (
                <FaHeart className="text-sm text-rose-500" />
              ) : (
                <FaRegHeart className="text-sm" />
              )}
            </button>
          )}
        </div>

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3">
          <div className="min-w-0 text-white">
            <h3 className="line-clamp-1 text-lg font-semibold tracking-tight">
              {title}
            </h3>
            <p className="mt-0.5 line-clamp-1 text-xs text-white/80">
              {[
                vehicle?.year ? `${vehicle.year} Model` : null,
                vehicle?.vehicleType
                  ? String(vehicle.vehicleType).replace(/_/g, " ").toUpperCase()
                  : null,
              ]
                .filter(Boolean)
                .join(" • ")}
            </p>
          </div>

          <div className="shrink-0 rounded-2xl bg-white/95 px-3 py-2 text-right shadow-sm">
            <p className="text-base font-semibold tracking-tight text-[var(--wd-primary)]">
              NPR {Number(vehicle?.dailyRate || 0).toLocaleString()}
            </p>
            <p className="text-[11px] text-[var(--wd-text-muted)]">per day</p>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center gap-2">
          {category && (
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--wd-primary-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--wd-primary)]">
              <span className={`h-2 w-2 rounded-full ${category.color}`} />
              {category.label}
            </span>
          )}
          {driverLabel && (
            <span className="rounded-full bg-[var(--wd-accent-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--wd-accent-strong)]">
              {driverLabel}
            </span>
          )}
        </div>

        {locationLabel && (
          <p className="mt-3 line-clamp-1 text-sm text-[var(--wd-text-muted)]">
            {locationLabel}
          </p>
        )}

        <div className="mt-3 grid grid-cols-3 gap-2">
          {badges.map((badge) => (
            <div
              key={badge}
              className="rounded-2xl border border-[var(--wd-border)] bg-[var(--wd-surface-muted)] px-2 py-2 text-center text-[11px] font-medium text-[var(--wd-text-muted)]"
            >
              {badge}
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 text-sm">
          <div className="min-h-5 flex-1">
            {reviewCount > 0 ? (
              <div className="flex items-center gap-2">
                <span className="text-amber-500">★</span>
                <span className="font-semibold text-[var(--wd-primary)]">
                  {rating.toFixed(1)}
                </span>
                <span className="text-xs text-[var(--wd-text-muted)]">
                  {reviewCount} review{reviewCount > 1 ? "s" : ""}
                </span>
              </div>
            ) : (
              <span className="text-xs text-slate-400">No reviews yet</span>
            )}
          </div>

          {secondaryTags.length > 0 && (
            <div className="flex flex-wrap justify-end gap-1.5">
              {secondaryTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[var(--wd-border)] bg-white px-2 py-0.5 text-[10px] font-medium text-[var(--wd-primary)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-auto pt-4">
          <button
            type="button"
            onClick={() => nav(`/vehicles/${vehicle.id}`)}
            className="wd-btn-secondary w-full px-4 py-2.5 text-sm"
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  );
};

export default VehicleCard;
