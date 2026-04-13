import React, { useEffect, useMemo, useState } from "react";
import PageHeader from "../components/common/PageHeader";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { useSelector } from "react-redux";
import FullPageLoading from "../components/common/FullPageLoading";
import { showError, showSuccess } from "../utils/toast";

const API_BASE = "http://localhost:8080/api";

const toFirstCap = (value) => {
  const s = String(value || "").trim();
  if (!s) return "—";
  const normalized = s.replace(/_/g, " ").toLowerCase();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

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

const VehicleDetails = () => {
  const nav = useNavigate();
  const { id } = useParams();

  const tokenFromRedux = useSelector((state) => state.auth.token);
  const userFromRedux = useSelector((state) => state.auth.user);
  const token = tokenFromRedux || localStorage.getItem("token");
  const role = userFromRedux?.role || localStorage.getItem("role");

  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [driverOption, setDriverOption] = useState("self_drive");
  const [bookingLoading, setBookingLoading] = useState(false);

  const [availabilityCheckLoading, setAvailabilityCheckLoading] =
    useState(false);
  const [dateAvailability, setDateAvailability] = useState(null);
  const [availabilityReason, setAvailabilityReason] = useState("");

  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const [reviewsData, setReviewsData] = useState({
    averageRating: 0,
    totalReviews: 0,
    reviews: [],
  });
  const [reviewsLoading, setReviewsLoading] = useState(false);

  useEffect(() => {
    const fetchVehicle = async () => {
      try {
        setLoading(true);
        setPageError("");

        const res = await axios.get(`${API_BASE}/vehicles/${id}`);
        setVehicle(res.data.vehicle);
        setActiveImageIndex(0);
      } catch (err) {
        setPageError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchVehicle();
  }, [id]);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setReviewsLoading(true);

        const res = await axios.get(`${API_BASE}/reviews/vehicle/${id}`);
        setReviewsData({
          averageRating: res.data.averageRating || 0,
          totalReviews: res.data.totalReviews || 0,
          reviews: res.data.reviews || [],
        });
      } catch (err) {
        setReviewsData({
          averageRating: 0,
          totalReviews: 0,
          reviews: [],
        });
      } finally {
        setReviewsLoading(false);
      }
    };

    fetchReviews();
  }, [id]);

  useEffect(() => {
    const checkAvailability = async () => {
      if (!startDate || !endDate) {
        setDateAvailability(null);
        setAvailabilityReason("");
        return;
      }

      if (new Date(endDate) < new Date(startDate)) {
        setDateAvailability(false);
        setAvailabilityReason("invalid_dates");
        return;
      }

      try {
        setAvailabilityCheckLoading(true);
        setAvailabilityReason("");
        setDateAvailability(null);

        const res = await axios.get(`${API_BASE}/vehicles/${id}/availability`, {
          params: { startDate, endDate },
        });

        setDateAvailability(Boolean(res.data.available));
        setAvailabilityReason(res.data.reason || "");
      } catch (err) {
        setDateAvailability(null);
        setAvailabilityReason("");
      } finally {
        setAvailabilityCheckLoading(false);
      }
    };

    checkAvailability();
  }, [id, startDate, endDate]);

  const hasSelfDrive = useMemo(() => {
    const opt = String(vehicle?.driverOption || "").toLowerCase();
    return opt === "self_drive" || opt === "both";
  }, [vehicle]);

  const hasWithDriver = useMemo(() => {
    const opt = String(vehicle?.driverOption || "").toLowerCase();
    return opt === "with_driver" || opt === "both";
  }, [vehicle]);

  useEffect(() => {
    if (!vehicle) return;

    const opt = String(vehicle.driverOption || "").toLowerCase();

    if (opt === "self_drive") setDriverOption("self_drive");
    if (opt === "with_driver") setDriverOption("with_driver");

    if (
      opt === "both" &&
      driverOption !== "self_drive" &&
      driverOption !== "with_driver"
    ) {
      setDriverOption("self_drive");
    }
  }, [vehicle, driverOption]);

  const images = useMemo(() => {
    if (!vehicle) return [];
    const arr = Array.isArray(vehicle.imageUrls)
      ? vehicle.imageUrls.filter(Boolean)
      : [];
    if (arr.length) return arr;
    if (vehicle.imageUrl) return [vehicle.imageUrl];
    return [];
  }, [vehicle]);

  const mainImage = images[activeImageIndex] || null;

  const dailyRate = vehicle?.dailyRate ? Number(vehicle.dailyRate) : 0;
  const driverFeePerDay = Number(vehicle?.driverFeePerDay || 0);

  const category = vehicle?.category
    ? categoryConfig[vehicle.category] || {
        label: String(vehicle.category).replace(/_/g, " "),
        color: "bg-slate-700/85",
      }
    : null;

  const daysInclusive = useMemo(() => {
    if (!startDate || !endDate) return 0;
    const s = new Date(startDate);
    const e = new Date(endDate);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;
    if (e < s) return 0;
    const diff = (e - s) / (1000 * 60 * 60 * 24);
    return Math.floor(diff) + 1;
  }, [startDate, endDate]);

  const tripSubtotal = useMemo(() => {
    if (!daysInclusive) return 0;

    const base = dailyRate * daysInclusive;
    const driverFee =
      driverOption === "with_driver" ? driverFeePerDay * daysInclusive : 0;

    return base + driverFee;
  }, [dailyRate, daysInclusive, driverOption, driverFeePerDay]);

  const canBook = useMemo(() => {
    if (!vehicle) return false;
    if (vehicle.availabilityStatus === "unavailable") return false;
    if (!startDate || !endDate) return false;
    if (daysInclusive <= 0) return false;
    if (dateAvailability === false) return false;

    const opt = String(vehicle.driverOption || "").toLowerCase();
    if (opt === "self_drive" && driverOption !== "self_drive") return false;
    if (opt === "with_driver" && driverOption !== "with_driver") return false;

    return true;
  }, [
    vehicle,
    startDate,
    endDate,
    daysInclusive,
    driverOption,
    dateAvailability,
  ]);

  const ownerName = useMemo(() => {
    const first = String(vehicle?.owner?.firstName || "").trim();
    const last = String(vehicle?.owner?.lastName || "").trim();
    const name = `${first} ${last}`.trim();
    return name ? toFirstCap(name) : "—";
  }, [vehicle]);

  const bookingSteps = [
    "Choose your travel dates and rental type.",
    "Send a booking request to the vehicle owner.",
    "Complete payment after the owner accepts your booking.",
  ];

  const handleBook = async () => {
    if (!token) {
      showError("Please log in to book a vehicle.");
      nav("/login");
      return;
    }

    if (role && role !== "customer") {
      showError("Only customers can book vehicles.");
      return;
    }

    if (!vehicle) return;

    if (vehicle.availabilityStatus === "unavailable") {
      showError("This vehicle is currently unavailable.");
      return;
    }

    if (!startDate || !endDate) {
      showError("Please select a pickup and return date.");
      return;
    }

    if (daysInclusive <= 0) {
      showError("Return date must be on or after the pickup date.");
      return;
    }

    if (dateAvailability === false) {
      showError("This vehicle is not available for the selected dates.");
      return;
    }

    const opt = String(vehicle.driverOption || "").toLowerCase();
    if (opt === "self_drive" && driverOption !== "self_drive") {
      showError("This vehicle is available only for self-drive.");
      return;
    }
    if (opt === "with_driver" && driverOption !== "with_driver") {
      showError("This vehicle is available only with a driver.");
      return;
    }

    try {
      setBookingLoading(true);

      await axios.post(
        `${API_BASE}/bookings`,
        {
          vehicleId: vehicle.id,
          startDate,
          endDate,
          driverOption,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      showSuccess("Booking placed! Waiting for owner approval.");
    } catch (err) {
      showError(err.response?.data?.message || err.message);
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <FullPageLoading />;

  if (pageError) {
    return (
      <>
        <PageHeader
          crumbs={[
            { label: "Home", to: "/" },
            { label: "Vehicles", to: "/vehicles" },
          ]}
          current={
            vehicle?.title ||
            `${vehicle?.brand || ""} ${vehicle?.model || ""}`.trim()
          }
        />
        <div className="min-h-screen bg-slate-50 grid place-items-center">
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700">
            {pageError}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        crumbs={[
          { label: "Home", to: "/" },
          { label: "Vehicles", to: "/vehicles" },
        ]}
        current={
          vehicle?.title ||
          `${vehicle?.brand || ""} ${vehicle?.model || ""}`.trim()
        }
      />

      <div className="min-h-screen bg-slate-50 pb-10">
        <div className="mx-auto container py-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-6">
              {/* Gallery */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 aspect-16/10">
                  {mainImage ? (
                    <img
                      src={mainImage}
                      alt="Vehicle"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-400">
                      No image
                    </div>
                  )}

                  {category && (
                    <div
                      className={`absolute top-3 left-3 z-10 px-3 py-1 text-[11px] font-semibold rounded-full text-white shadow-sm backdrop-blur-sm ${category.color}`}
                    >
                      {category.label}
                    </div>
                  )}

                  {images.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveImageIndex(
                            (i) => (i - 1 + images.length) % images.length,
                          )
                        }
                        className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow hover:bg-white"
                        aria-label="Previous image"
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveImageIndex((i) => (i + 1) % images.length)
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow hover:bg-white"
                        aria-label="Next image"
                      >
                        ›
                      </button>
                      <div className="absolute bottom-3 right-3 rounded-md bg-[#1E3A5F]/70 px-2 py-1 text-xs text-white">
                        {activeImageIndex + 1} / {images.length}
                      </div>
                    </>
                  )}
                </div>

                {images.length > 0 && (
                  <div className="mt-4 flex items-center gap-2">
                    <div className="flex flex-1 gap-2 overflow-x-auto pb-1">
                      {images.slice(0, 6).map((url, idx) => (
                        <button
                          key={url + idx}
                          type="button"
                          onClick={() => setActiveImageIndex(idx)}
                          className={[
                            "min-w-21 rounded-lg border px-3 py-2 text-xs font-medium",
                            activeImageIndex === idx
                              ? "border-[#1E3A5F] bg-[#1E3A5F] text-white"
                              : "border-slate-200 bg-white text-[#1E3A5F] hover:bg-slate-50",
                          ].join(" ")}
                        >
                          {idx === 0 ? "Main" : `Photo ${idx + 1}`}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Title */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-md bg-[#FF6D3A]/30 px-2 py-1 text-xs font-semibold text-[#FF6D3A]">
                      {vehicle.availabilityStatus === "available"
                        ? "Available"
                        : "Unavailable"}
                    </div>

                    <h1 className="mt-2 text-2xl font-semibold text-[#1E3A5F]">
                      {vehicle.title || `${vehicle.brand} ${vehicle.model}`}
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                      {vehicle.year} Model •{" "}
                      {vehicle.vehicleType?.toUpperCase()} •{" "}
                      {vehicle.color || "—"}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <InfoPill label={`${vehicle.seats || "—"} seats`} />
                      <InfoPill
                        label={
                          String(vehicle.driverOption || "").toLowerCase() ===
                          "both"
                            ? "Self drive or with driver"
                            : toFirstCap(vehicle.driverOption)
                        }
                      />
                      <InfoPill
                        label={`${toFirstCap(vehicle.city)} pickup`}
                      />
                    </div>
                  </div>

                  <div className="hidden sm:flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                    <span className="text-sm font-semibold text-[#1E3A5F]">
                      {reviewsData.averageRating || "—"}
                    </span>
                    <span className="text-amber-500">
                      {reviewsData.totalReviews > 0 ? "★★★★★" : "—"}
                    </span>
                    <span className="text-xs text-slate-500">
                      ({reviewsData.totalReviews} review
                      {reviewsData.totalReviews === 1 ? "" : "s"})
                    </span>
                  </div>
                </div>
              </div>

              {/* Specs */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="text-sm font-semibold text-[#1E3A5F]">
                  Specifications
                </h2>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <SpecCard
                    label="Seats"
                    value={vehicle.seats ? `${vehicle.seats}` : "—"}
                  />
                  <SpecCard
                    label="Fuel Type"
                    value={toFirstCap(vehicle.fuelType)}
                  />
                  <SpecCard
                    label="Transmission"
                    value={toFirstCap(vehicle.transmission)}
                  />
                  <SpecCard label="City" value={toFirstCap(vehicle.city)} />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="text-sm font-semibold text-[#1E3A5F]">
                  Vehicle Description
                </h2>
                <div className="mt-4 text-sm leading-7 text-slate-600">
                  {vehicle.description?.trim()
                    ? vehicle.description
                    : "No additional description has been provided for this vehicle yet."}
                </div>
              </div>

              {/* Owner */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="text-sm font-semibold text-[#1E3A5F]">
                  Vehicle Owner
                </h2>
                <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-[#1E3A5F] text-white grid place-items-center text-sm font-semibold">
                      {(vehicle.owner?.firstName?.[0] || "O").toUpperCase() +
                        (vehicle.owner?.lastName?.[0] || "W").toUpperCase()}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#1E3A5F]">
                        {ownerName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {vehicle.pickupAddress || "Pickup location"}
                      </div>
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-5 text-slate-600">
                    Booking requests go directly to the owner. Payment becomes
                    available after approval.
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-sm font-semibold text-[#1E3A5F]">
                    How booking works
                  </h2>
                  <span className="text-xs font-semibold text-slate-500">
                    Standard customer flow
                  </span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {bookingSteps.map((step, index) => (
                    <div
                      key={step}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                    >
                      <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6D3A]">
                        Step {index + 1}
                      </div>
                      <div className="mt-2 text-sm leading-6 text-slate-600">
                        {step}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reviews */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-sm font-semibold text-[#1E3A5F]">
                    Customer Reviews
                  </h2>
                  <div className="text-xs text-slate-500">
                    {reviewsData.totalReviews} review
                    {reviewsData.totalReviews === 1 ? "" : "s"}
                  </div>
                </div>

                {reviewsLoading ? (
                  <p className="mt-3 text-sm text-slate-600">
                    Loading reviews...
                  </p>
                ) : reviewsData.reviews.length > 0 ? (
                  <div className="mt-4 space-y-4">
                    {reviewsData.reviews.map((review) => (
                      <div
                        key={review.id}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="text-sm font-semibold text-slate-800">
                            {review.user?.firstName} {review.user?.lastName}
                          </div>
                          <div className="text-amber-500 text-sm font-semibold">
                            {"★".repeat(Number(review.rating || 0))}
                          </div>
                        </div>

                        <div className="mt-2 text-sm text-slate-600">
                          {review.comment || "No comment provided."}
                        </div>

                        {review.ownerResponse ? (
                          <div className="mt-3 rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900">
                            <div className="font-semibold">Owner Response</div>
                            <div className="mt-1 whitespace-pre-wrap">
                              {review.ownerResponse}
                            </div>
                          </div>
                        ) : null}

                        <div className="mt-2 text-xs text-slate-400">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-600">No reviews yet.</p>
                )}
              </div>
            </div>

            {/* Booking card */}
            <div className="lg:col-span-4 lg:self-start">
              <div className="sticky top-24 z-10 rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Daily rate
                    </div>
                    <div className="text-xl font-bold text-[#1E3A5F]">
                      NPR {dailyRate.toLocaleString()}
                    </div>
                  </div>
                  <div className="text-xs text-slate-500">/day</div>
                </div>

                <div className="mt-4 rounded-2xl bg-[linear-gradient(135deg,#1E3A5F_0%,#2f537d_100%)] p-4 text-white">
                  <div className="text-sm font-semibold">Booking summary</div>
                  <div className="mt-2 text-xs leading-5 text-slate-200">
                    Submit your request first. Online or cash payment is chosen
                    only after the owner accepts.
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <MiniMetric
                      label="Rental type"
                      value={
                        driverOption === "with_driver"
                          ? "With Driver"
                          : "Self Drive"
                      }
                    />
                    <MiniMetric
                      label="Trip days"
                      value={daysInclusive || 0}
                    />
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  <Field label="Pickup Date">
                    <input
                      type="date"
                      value={startDate}
                      min={new Date().toISOString().slice(0, 10)}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-300"
                    />
                  </Field>

                  <Field label="Return Date">
                    <input
                      type="date"
                      value={endDate}
                      min={startDate || new Date().toISOString().slice(0, 10)}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-300"
                    />
                  </Field>

                  {(availabilityCheckLoading || dateAvailability !== null) && (
                    <div
                      className={[
                        "rounded-lg border px-3 py-2 text-xs",
                        availabilityCheckLoading
                          ? "border-slate-200 bg-slate-50 text-slate-600"
                          : dateAvailability
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-rose-200 bg-rose-50 text-rose-700",
                      ].join(" ")}
                    >
                      {availabilityCheckLoading
                        ? "Checking availability..."
                        : dateAvailability
                          ? "Available for selected dates"
                          : availabilityReason === "already_booked"
                            ? "Not available: already booked for these dates"
                            : availabilityReason === "invalid_dates"
                              ? "Invalid dates"
                              : "Not available for selected dates"}
                    </div>
                  )}

                  <Field label="Rental Type">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={!hasWithDriver}
                        onClick={() => setDriverOption("with_driver")}
                        className={
                          !hasWithDriver
                            ? "rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-400 cursor-not-allowed"
                            : driverOption === "with_driver"
                              ? "rounded-lg bg-[#1E3A5F] px-3 py-2 text-sm font-semibold text-white"
                              : "rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                        }
                      >
                        With Driver
                      </button>

                      <button
                        type="button"
                        disabled={!hasSelfDrive}
                        onClick={() => setDriverOption("self_drive")}
                        className={
                          !hasSelfDrive
                            ? "rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-400 cursor-not-allowed"
                            : driverOption === "self_drive"
                              ? "rounded-lg bg-[#1E3A5F] px-3 py-2 text-sm font-semibold text-white"
                              : "rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                        }
                      >
                        Self Drive
                      </button>
                    </div>

                    {String(vehicle.driverOption || "").toLowerCase() !==
                      "both" && (
                      <p className="mt-2 text-[11px] text-slate-500">
                        This vehicle is available only for{" "}
                        {toFirstCap(vehicle.driverOption)}.
                      </p>
                    )}
                  </Field>

                  <Field label="Pickup Location">
                    <div className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
                      {toFirstCap(vehicle.city)}, {vehicle.pickupAddress}
                    </div>
                  </Field>
                </div>

                <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Daily Rate</span>
                    <span className="font-semibold text-[#1E3A5F]">
                      NPR {dailyRate.toLocaleString()}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-slate-600">Days</span>
                    <span className="font-semibold text-[#1E3A5F]">
                      {daysInclusive || 0}
                    </span>
                  </div>

                  {driverOption === "with_driver" && driverFeePerDay > 0 && (
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-slate-600">Driver Fee</span>
                      <span className="font-semibold text-[#1E3A5F]">
                        NPR{" "}
                        {(
                          driverFeePerDay * (daysInclusive || 0)
                        ).toLocaleString()}
                      </span>
                    </div>
                  )}

                  <div className="mt-3 border-t border-slate-200 pt-3 flex items-center justify-between">
                    <span className="font-semibold text-[#1E3A5F]">
                      Grand Total
                    </span>
                    <span className="font-semibold text-[#FF6D3A]">
                      NPR {tripSubtotal.toLocaleString()}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={
                    !canBook || bookingLoading || availabilityCheckLoading
                  }
                  onClick={handleBook}
                  className="mt-5 w-full rounded-xl bg-[#FF6D3A]/85 px-4 py-3 text-sm font-semibold text-white hover:bg-[#FF6D3A] disabled:opacity-60"
                >
                  {bookingLoading ? "Booking..." : "Book Now"}
                </button>

                {vehicle.availabilityStatus === "unavailable" && (
                  <p className="mt-2 text-xs text-slate-500">
                    The owner marked this vehicle as unavailable.
                  </p>
                )}

                {!token && (
                  <p className="mt-2 text-xs text-slate-500">
                    Sign in as a customer to send a booking request.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

function Field({ label, children }) {
  return (
    <div>
      <div className="mb-1 text-xs font-semibold text-slate-700">{label}</div>
      {children}
    </div>
  );
}

function InfoPill({ label }) {
  return (
    <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
      {label}
    </span>
  );
}

function MiniMetric({ label, value }) {
  return (
    <div className="rounded-xl bg-white/10 p-3">
      <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300">
        {label}
      </div>
      <div className="mt-1 text-sm font-semibold text-white">{value}</div>
    </div>
  );
}

function SpecCard({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-1 text-sm font-semibold text-[#1E3A5F]">
        {String(value)}
      </div>
    </div>
  );
}

export default VehicleDetails;
