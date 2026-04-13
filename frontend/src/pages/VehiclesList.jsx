import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { useSearchParams } from "react-router-dom";
import VehicleCard from "../components/widgets/VehicleCard";
import FullPageLoading from "../components/common/FullPageLoading";
import PageHeader from "../components/common/PageHeader";

const API_BASE = "http://localhost:8080/api";

const categoryLabelMap = {
  tour: "Tour Vehicles",
  wedding: "Wedding Vehicles",
  luxury: "Luxury Vehicles",
  economy: "Economy Vehicles",
  electric: "Electric Vehicles",
  with_driver: "With Driver",
};

const VehiclesList = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetching, setFetching] = useState(false);
  const [pageError, setPageError] = useState("");

  // Backend filters
  const [location, setLocation] = useState(searchParams.get("city") || "");
  const [cityOptions, setCityOptions] = useState([]);
  const [startDate, setStartDate] = useState(
    searchParams.get("startDate") || "",
  );
  const [endDate, setEndDate] = useState(searchParams.get("endDate") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");

  // Client filters
  const [type, setType] = useState(
    searchParams.get("vehicleType") || "All Types",
  );
  const [maxPrice, setMaxPrice] = useState(20000);
  const [seatsGroup, setSeatsGroup] = useState("any");
  const [transmission, setTransmission] = useState("any");
  const [driverOption, setDriverOption] = useState(
    searchParams.get("driverOption") || "any",
  );
  const [tag, setTag] = useState(searchParams.get("tag") || "");
  const [sortBy, setSortBy] = useState("recommended");

  const isFirstLoad = useRef(true);
  const priceTouched = useRef(false);

  useEffect(() => {
    if (!startDate || !endDate) return;
    if (new Date(endDate) < new Date(startDate)) {
      setEndDate("");
    }
  }, [startDate, endDate]);

  useEffect(() => {
    const nextParams = new URLSearchParams();

    if (location.trim()) nextParams.set("city", location.trim());
    if (startDate) nextParams.set("startDate", startDate);
    if (endDate) nextParams.set("endDate", endDate);
    if (category) nextParams.set("category", category);
    if (type !== "All Types") nextParams.set("vehicleType", type);
    if (driverOption !== "any") nextParams.set("driverOption", driverOption);
    if (tag.trim()) nextParams.set("tag", tag.trim());

    setSearchParams(nextParams, { replace: true });
  }, [
    location,
    startDate,
    endDate,
    category,
    type,
    driverOption,
    tag,
    setSearchParams,
  ]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchVehicles = async () => {
      try {
        setPageError("");

        if (isFirstLoad.current) setLoading(true);
        else setFetching(true);

        const params = {
          ...(location.trim() ? { city: location.trim() } : {}),
          ...(category ? { category } : {}),
          ...(type !== "All Types" ? { vehicleType: type } : {}),
          ...(tag.trim() ? { tag: tag.trim() } : {}),
          ...(startDate && endDate ? { startDate, endDate } : {}),
        };

        const res = await axios.get(`${API_BASE}/vehicles`, {
          params,
          signal: controller.signal,
          headers: { "Cache-Control": "no-cache" },
        });

        const list = res.data.vehicles || [];
        setVehicles(list);

        const cityRes = await axios.get(`${API_BASE}/vehicles/cities`, {
          signal: controller.signal,
        });

        setCityOptions(cityRes.data.cities || []);
      } catch (err) {
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") return;
        setPageError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
        setFetching(false);
        isFirstLoad.current = false;
      }
    };

    fetchVehicles();
    return () => controller.abort();
  }, [location, startDate, endDate, category, type, tag]);

  const computedMaxPrice = useMemo(() => {
    const prices = vehicles
      .map((v) => Number(v.dailyRate || 0))
      .filter((n) => Number.isFinite(n) && n > 0);

    if (!prices.length) return 20000;

    const max = Math.max(...prices);
    return Math.ceil(max / 500) * 500;
  }, [vehicles]);

  useEffect(() => {
    if (!priceTouched.current) {
      setMaxPrice(computedMaxPrice);
    } else {
      setMaxPrice((prev) => Math.min(prev, computedMaxPrice));
    }
  }, [computedMaxPrice]);

  const filteredVehicles = useMemo(() => {
    const nextVehicles = vehicles.filter((v) => {
      const price = Number(v.dailyRate || 0);
      const matchPrice =
        Number.isFinite(price) && price > 0 ? price <= maxPrice : true;

      const seats = Number(v.seats || 0);
      const matchSeats =
        seatsGroup === "any"
          ? true
          : seatsGroup === "2-4"
            ? seats >= 2 && seats <= 4
            : seatsGroup === "5-6"
              ? seats >= 5 && seats <= 6
              : seatsGroup === "7+"
                ? seats >= 7
                : true;

      const matchTransmission =
        transmission === "any"
          ? true
          : String(v.transmission || "").toLowerCase() === transmission;

      const vDriver = String(v.driverOption || "").toLowerCase();
      const matchDriver =
        driverOption === "any"
          ? true
          : driverOption === "self_drive"
            ? vDriver === "self_drive" || vDriver === "both"
            : driverOption === "with_driver"
              ? vDriver === "with_driver" || vDriver === "both"
              : true;

      return matchPrice && matchSeats && matchTransmission && matchDriver;
    });

    const sortedVehicles = [...nextVehicles];

    if (sortBy === "price_low") {
      sortedVehicles.sort(
        (a, b) => Number(a.dailyRate || 0) - Number(b.dailyRate || 0),
      );
    } else if (sortBy === "price_high") {
      sortedVehicles.sort(
        (a, b) => Number(b.dailyRate || 0) - Number(a.dailyRate || 0),
      );
    } else if (sortBy === "newest") {
      sortedVehicles.sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
      );
    } else {
      sortedVehicles.sort((a, b) => {
        const aAvailable = String(a.availabilityStatus || "").toLowerCase();
        const bAvailable = String(b.availabilityStatus || "").toLowerCase();
        if (aAvailable === "available" && bAvailable !== "available") return -1;
        if (aAvailable !== "available" && bAvailable === "available") return 1;
        return Number(a.dailyRate || 0) - Number(b.dailyRate || 0);
      });
    }

    return sortedVehicles;
  }, [vehicles, maxPrice, seatsGroup, transmission, driverOption, sortBy]);

  const clearAll = () => {
    priceTouched.current = false;
    setLocation("");
    setStartDate("");
    setEndDate("");
    setCategory("");
    setType("All Types");
    setSeatsGroup("any");
    setTransmission("any");
    setDriverOption("any");
    setTag("");
  };

  if (loading) return <FullPageLoading text="Loading vehicles..." />;

  if (pageError) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-xl w-full rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700">
          {pageError}
        </div>
      </div>
    );
  }

  const currentCategoryLabel = category
    ? categoryLabelMap[category] || category
    : "";

  const activeFilters = [
    location && `City: ${location}`,
    currentCategoryLabel && `Category: ${currentCategoryLabel}`,
    type !== "All Types" && `Type: ${type.toUpperCase()}`,
    startDate && endDate && `${startDate} to ${endDate}`,
    seatsGroup !== "any" && `Seats: ${seatsGroup}`,
    transmission !== "any" && `Transmission: ${transmission}`,
    driverOption !== "any" &&
      `Driver: ${driverOption === "with_driver" ? "With Driver" : "Self Drive"}`,
    tag.trim() && `Tag: ${tag.trim()}`,
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHeader crumbs={[{ label: "Home", to: "/" }]} current="Vehicles" />

      <div className="mx-auto container px-4 py-5">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Filters */}
          <aside className="lg:col-span-3">
            <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-[#1E3A5F]">
                    Filters
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    Filtering happens automatically
                  </div>
                  {fetching && (
                    <div className="mt-1 text-[11px] text-slate-400">
                      Refreshing...
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={clearAll}
                  className="text-sm font-semibold text-[#FF6D3A] hover:underline"
                >
                  Clear
                </button>
              </div>

              <div className="mt-4 space-y-4">
                <Field label="Location (City)">
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:bg-white focus:border-slate-300"
                  >
                    <option value="">All Cities</option>
                    {cityOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Category">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:bg-white focus:border-slate-300"
                  >
                    <option value="">All Categories</option>
                    <option value="tour">Tour Vehicles</option>
                    <option value="wedding">Wedding Vehicles</option>
                    <option value="luxury">Luxury Vehicles</option>
                    <option value="economy">Economy Vehicles</option>
                    <option value="electric">Electric Vehicles</option>
                    <option value="with_driver">With Driver</option>
                  </select>
                </Field>

                <Field label="Pickup Date">
                  <input
                    type="date"
                    value={startDate}
                    min={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:bg-white focus:border-slate-300"
                  />
                </Field>

                <Field label="Return Date">
                  <input
                    type="date"
                    value={endDate}
                    min={startDate || new Date().toISOString().slice(0, 10)}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:bg-white focus:border-slate-300"
                  />
                </Field>

                <Field label="Vehicle Type">
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:bg-white focus:border-slate-300"
                  >
                    <option>All Types</option>
                    <option value="car">car</option>
                    <option value="suv">suv</option>
                    <option value="van">van</option>
                    <option value="bike">bike</option>
                  </select>
                </Field>

                <Field label="Tag">
                  <input
                    type="text"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    placeholder="e.g. premium"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:bg-white focus:border-slate-300"
                  />
                </Field>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-sm font-semibold text-slate-700">
                    Quick Filters
                  </div>

                  <div className="mt-3">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-semibold text-slate-600">
                        Max price / day
                      </div>
                      <div className="text-xs font-semibold text-[#1E3A5F]">
                        NPR {Number(maxPrice).toLocaleString()}
                      </div>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={computedMaxPrice}
                      step={500}
                      value={maxPrice}
                      onChange={(e) => {
                        priceTouched.current = true;
                        setMaxPrice(Number(e.target.value));
                      }}
                      className="mt-2 w-full accent-[#1E3A5F]"
                    />
                    <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                      <span>NPR 0</span>
                      <span>
                        NPR {Number(computedMaxPrice).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="mb-1 text-xs font-semibold text-slate-600">
                      Driver Option
                    </div>
                    <select
                      value={driverOption}
                      onChange={(e) => setDriverOption(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-slate-300"
                    >
                      <option value="any">Any</option>
                      <option value="with_driver">With Driver</option>
                      <option value="self_drive">Self Drive</option>
                    </select>
                  </div>

                  <div className="mt-4">
                    <div className="mb-2 text-xs font-semibold text-slate-600">
                      Seats
                    </div>
                    <div className="grid grid-cols-2 gap-2 accent-[#1E3A5F]">
                      <RadioPill
                        name="seats"
                        label="Any"
                        checked={seatsGroup === "any"}
                        onChange={() => setSeatsGroup("any")}
                      />
                      <RadioPill
                        name="seats"
                        label="2-4 Seats"
                        checked={seatsGroup === "2-4"}
                        onChange={() => setSeatsGroup("2-4")}
                      />
                      <RadioPill
                        name="seats"
                        label="5-6 Seats"
                        checked={seatsGroup === "5-6"}
                        onChange={() => setSeatsGroup("5-6")}
                      />
                      <RadioPill
                        name="seats"
                        label="7+ Seats"
                        checked={seatsGroup === "7+"}
                        onChange={() => setSeatsGroup("7+")}
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="mb-2 text-xs font-semibold text-slate-600">
                      Transmission
                    </div>
                    <div className="grid grid-cols-2 gap-2 accent-[#1E3A5F]">
                      <RadioPill
                        name="trans"
                        label="Any"
                        checked={transmission === "any"}
                        onChange={() => setTransmission("any")}
                      />
                      <RadioPill
                        name="trans"
                        label="Manual"
                        checked={transmission === "manual"}
                        onChange={() => setTransmission("manual")}
                      />
                      <RadioPill
                        name="trans"
                        label="Automatic"
                        checked={transmission === "automatic"}
                        onChange={() => setTransmission("automatic")}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Results */}
          <main className="lg:col-span-9">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="text-sm font-semibold text-[#1E3A5F]">
                    {filteredVehicles.length} vehicles found
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {currentCategoryLabel
                      ? `Showing results for ${currentCategoryLabel}`
                      : "Browse available vehicles across categories and cities."}
                  </div>

                  {activeFilters.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {activeFilters.map((item) => (
                        <span
                          key={item}
                          className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-600"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="w-full max-w-xs">
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Sort Results
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:bg-white focus:border-slate-300"
                  >
                    <option value="recommended">Recommended</option>
                    <option value="price_low">Price: Low to High</option>
                    <option value="price_high">Price: High to Low</option>
                    <option value="newest">Newest Listings</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <StatChip
                  label="Available today"
                  value={
                    vehicles.filter(
                      (v) =>
                        String(v.availabilityStatus || "").toLowerCase() ===
                        "available",
                    ).length
                  }
                />
                <StatChip
                  label="Cities"
                  value={cityOptions.length || "—"}
                />
                <StatChip
                  label="Date filter"
                  value={startDate && endDate ? "Applied" : "Not set"}
                />
              </div>
            </div>

            <div className="mt-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {filteredVehicles.map((v) => (
                  <VehicleCard key={v.id} vehicle={v} />
                ))}
              </div>

              {filteredVehicles.length === 0 && (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center">
                  <div className="text-lg font-semibold text-[#1E3A5F]">
                    No vehicles match these filters
                  </div>
                  <div className="mt-2 text-sm text-slate-500">
                    Try widening your dates, changing the city, or clearing a
                    few filters to see more listings.
                  </div>
                  <button
                    type="button"
                    onClick={clearAll}
                    className="mt-5 rounded-xl bg-[#1E3A5F] px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

function Field({ label, children, className = "" }) {
  return (
    <div className={className}>
      <div className="mb-1 text-xs font-semibold text-slate-600">{label}</div>
      {children}
    </div>
  );
}

function StatChip({ label, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
        {label}
      </div>
      <div className="mt-2 text-lg font-bold text-[#1E3A5F]">{value}</div>
    </div>
  );
}

function RadioPill({ name, label, checked, onChange }) {
  return (
    <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer">
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="h-4 w-4"
      />
      <span className="text-sm font-medium">{label}</span>
    </label>
  );
}

export default VehiclesList;
