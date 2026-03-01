import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import VehicleCard from "../components/widgets/VehicleCard";
import FullPageLoading from "../components/common/FullPageLoading";
import PageHeader from "../components/common/PageHeader";

const API_BASE = "http://localhost:8080/api";

const VehiclesList = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  // Filters
  const [location, setLocation] = useState("");
  const [type, setType] = useState("All Types");

  const [maxPrice, setMaxPrice] = useState(20000); // slider max
  const [seatsGroup, setSeatsGroup] = useState("any"); // any | 2-4 | 5-6 | 7+
  const [transmission, setTransmission] = useState("any"); // any | manual | automatic
  const [driverOption, setDriverOption] = useState("any"); // any | self_drive | with_driver
  const [availability, setAvailability] = useState("any"); // any | available | unavailable

  // fetch vehicles
  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        setLoading(true);
        setPageError("");

        const res = await axios.get(`${API_BASE}/vehicles`);
        setVehicles(res.data.vehicles || []);
      } catch (err) {
        setPageError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchVehicles();
  }, []);

  // For slider UX: set a sensible maximum based on data
  const computedMaxPrice = useMemo(() => {
    const prices = vehicles
      .map((v) => Number(v.dailyRate || 0))
      .filter((n) => Number.isFinite(n) && n > 0);

    if (!prices.length) return 20000;

    const max = Math.max(...prices);
    // round up to nearest 500
    return Math.ceil(max / 500) * 500;
  }, [vehicles]);

  // keep slider within computed max
  useEffect(() => {
    if (maxPrice > computedMaxPrice) setMaxPrice(computedMaxPrice);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [computedMaxPrice]);

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      // Location (city contains)
      const matchLocation = location
        ? String(v.city || "")
            .toLowerCase()
            .includes(location.toLowerCase())
        : true;

      // Vehicle type
      const matchType =
        type === "All Types"
          ? true
          : String(v.vehicleType || "").toLowerCase() === type.toLowerCase();

      // Price
      const price = Number(v.dailyRate || 0);
      const matchPrice =
        Number.isFinite(price) && price > 0 ? price <= maxPrice : true;

      // Seats group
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

      // Transmission
      const matchTransmission =
        transmission === "any"
          ? true
          : String(v.transmission || "").toLowerCase() === transmission;

      // Driver option
      // If backend sometimes has "both", still allow it to match either filter.
      const vDriver = String(v.driverOption || "").toLowerCase();
      const matchDriver =
        driverOption === "any"
          ? true
          : driverOption === "self_drive"
            ? vDriver === "self_drive" || vDriver === "both"
            : driverOption === "with_driver"
              ? vDriver === "with_driver" || vDriver === "both"
              : true;

      // Availability
      const matchAvailability =
        availability === "any"
          ? true
          : String(v.availabilityStatus || "").toLowerCase() === availability;

      return (
        matchLocation &&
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
    location,
    type,
    maxPrice,
    seatsGroup,
    transmission,
    driverOption,
    availability,
  ]);

  const clearAll = () => {
    setLocation("");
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
      {/* PageHeader instead of breadcrumb */}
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
                    Filter results instantly
                  </div>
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
                <Field label="Location">
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Kathmandu"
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

                  {/* Driver option (NO BOTH OPTION) */}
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
                Filtering happens automatically.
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
