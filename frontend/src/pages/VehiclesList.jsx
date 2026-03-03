import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import VehicleCard from "../components/widgets/VehicleCard";
import FullPageLoading from "../components/common/FullPageLoading";
import PageHeader from "../components/common/PageHeader";

const API_BASE = "http://localhost:8080/api";

const VehiclesList = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetching, setFetching] = useState(false);
  const [pageError, setPageError] = useState("");

  // Backend Filters
  const [location, setLocation] = useState("");
  const [cityOptions, setCityOptions] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Client side Filters
  const [type, setType] = useState("All Types");
  const [maxPrice, setMaxPrice] = useState(20000);
  const [seatsGroup, setSeatsGroup] = useState("any");
  const [transmission, setTransmission] = useState("any");
  const [driverOption, setDriverOption] = useState("any");
  const [availability, setAvailability] = useState("any");

  const isFirstLoad = useRef(true);

  useEffect(() => {
    if (!startDate || !endDate) return;
    if (new Date(endDate) < new Date(startDate)) {
      setEndDate("");
    }
  }, [startDate, endDate]);

  // fetch vehicles from backend with filters
  useEffect(() => {
    const controller = new AbortController();

    const fetchVehicles = async () => {
      try {
        setPageError("");

        if (isFirstLoad.current) setLoading(true);
        else setFetching(true);

        const params = {
          ...(location.trim() ? { city: location.trim() } : {}),
          ...(startDate && endDate ? { startDate, endDate } : {}),
        };

        // console.log("GET /vehicles params =", params);

        const res = await axios.get(`${API_BASE}/vehicles`, {
          params,
          signal: controller.signal,
          headers: { "Cache-Control": "no-cache" },
        });

        const list = res.data.vehicles || [];
        setVehicles(list);

        // build city dropdown options
        setCityOptions((prev) => {
          if (prev.length) return prev;

          const unique = Array.from(
            new Set(
              list
                .map((v) => String(v.city || "").trim())
                .filter(Boolean)
                .map((c) => c.toLowerCase()),
            ),
          )
            .map((c) => c.charAt(0).toUpperCase() + c.slice(1))
            .sort();

          return unique;
        });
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
  }, [location, startDate, endDate]);

  const computedMaxPrice = useMemo(() => {
    const prices = vehicles
      .map((v) => Number(v.dailyRate || 0))
      .filter((n) => Number.isFinite(n) && n > 0);

    if (!prices.length) return 20000;

    const max = Math.max(...prices);
    return Math.ceil(max / 500) * 500;
  }, [vehicles]);

  useEffect(() => {
    if (maxPrice > computedMaxPrice) setMaxPrice(computedMaxPrice);
  }, [computedMaxPrice]); // keep as-is

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      const matchType =
        type === "All Types"
          ? true
          : String(v.vehicleType || "").toLowerCase() === type.toLowerCase();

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

      const matchAvailability =
        availability === "any"
          ? true
          : String(v.availabilityStatus || "").toLowerCase() === availability;

      return (
        matchType &&
        matchPrice &&
        matchSeats &&
        matchTransmission &&
        matchDriver &&
        matchAvailability
      );
    });
  }, [
    vehicles,
    type,
    maxPrice,
    seatsGroup,
    transmission,
    driverOption,
    availability,
  ]);

  const clearAll = () => {
    setLocation("");
    setStartDate("");
    setEndDate("");
    setType("All Types");
    setMaxPrice(computedMaxPrice || 20000);
    setSeatsGroup("any");
    setTransmission("any");
    setDriverOption("any");
    setAvailability("any");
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
                {/* City dropdown */}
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

                {/* Backend: Date filters */}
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

                {/* Quick Filters */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-sm font-semibold text-slate-700">
                    Quick Filters
                  </div>

                  {/* Price slider */}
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
                      onChange={(e) => setMaxPrice(Number(e.target.value))}
                      className="mt-2 w-full accent-[#1E3A5F]"
                    />
                    <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                      <span>NPR 0</span>
                      <span>
                        NPR {Number(computedMaxPrice).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Driver option */}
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

                  {/* Seats */}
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

                  {/* Transmission */}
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

                  {/* Availability */}
                  <div className="mt-4">
                    <div className="mb-1 text-xs font-semibold text-slate-600">
                      Availability
                    </div>
                    <select
                      value={availability}
                      onChange={(e) => setAvailability(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-slate-300"
                    >
                      <option value="any">Any</option>
                      <option value="available">Available</option>
                      <option value="unavailable">Unavailable</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Results */}
          <main className="lg:col-span-9">
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
              <div className="text-sm font-semibold text-[#1E3A5F]">
                {filteredVehicles.length} vehicles found
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Backend filters by City + Date (only when both dates selected).
              </div>
            </div>

            <div className="mt-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {filteredVehicles.map((v) => (
                  <VehicleCard key={v.id} vehicle={v} />
                ))}
              </div>

              {filteredVehicles.length === 0 && (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 text-slate-600">
                  No vehicles found.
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
