import React, { useMemo } from "react";

const VehiclesList = () => {
  const vehicles = useMemo(
    () => [
      {
        id: 1,
        name: "Toyota Land Cruiser",
        subtitle: "Prado 2022 • With Driver",
        rating: 4.8,
        reviews: 124,
        price: "NPR 8,500",
        badges: ["7 Seats", "Diesel", "Auto", "AC"],
      },
      {
        id: 2,
        name: "Suzuki Swift",
        subtitle: "2023 Model • Without Driver",
        rating: 4.9,
        reviews: 89,
        price: "NPR 3,500",
        badges: ["5 Seats", "Petrol", "Manual", "AC"],
      },
      {
        id: 3,
        name: "Hyundai Creta",
        subtitle: "2022 Model • With Driver",
        rating: 4.7,
        reviews: 56,
        price: "NPR 5,500",
        badges: ["5 Seats", "Petrol", "Auto", "AC"],
      },
      {
        id: 4,
        name: "Honda City",
        subtitle: "2023 Model • Without Driver",
        rating: 4.6,
        reviews: 78,
        price: "NPR 4,500",
        badges: ["5 Seats", "Petrol", "Auto", "AC"],
      },
      {
        id: 5,
        name: "Royal Enfield Classic",
        subtitle: "350cc • Without Driver",
        rating: 4.9,
        reviews: 67,
        price: "NPR 2,000",
        badges: ["2 Seats", "Petrol", "Manual", "AC"],
      },
      {
        id: 6,
        name: "Toyota Fortuner",
        subtitle: "2022 Model • With Driver",
        rating: 4.8,
        reviews: 92,
        price: "NPR 12,000",
        badges: ["7 Seats", "Diesel", "Auto", "AC"],
      },
    ],
    [],
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Breadcrumb */}
      <div className="mx-auto container px-4 pt-6">
        <div className="text-sm text-slate-500">
          <span className="hover:text-slate-700 cursor-pointer">Home</span>
          <span className="mx-2">/</span>
          <span className="text-slate-700 font-medium">Vehicles</span>
        </div>
      </div>

      {/* Two-column layout: Filters (left) + Listing (right) */}
      <div className="mx-auto container px-4 py-5">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT: Filters */}
          <aside className="lg:col-span-3">
            <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-[#1E3A5F]">
                    Filters
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    Narrow down your vehicle search
                  </div>
                </div>
                <button
                  type="button"
                  className="text-sm font-semibold text-[#FF6D3A] hover:underline"
                >
                  Clear
                </button>
              </div>

              <div className="mt-4 space-y-4">
                <Field label="Location">
                  <input
                    type="text"
                    defaultValue="Kathmandu"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:bg-white focus:border-slate-300"
                  />
                </Field>

                <Field label="Pickup Date">
                  <input
                    type="date"
                    defaultValue="2025-12-20"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:bg-white focus:border-slate-300"
                  />
                </Field>

                <Field label="Return Date">
                  <input
                    type="date"
                    defaultValue="2025-12-23"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:bg-white focus:border-slate-300"
                  />
                </Field>

                <Field label="Vehicle Type">
                  <select className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:bg-white focus:border-slate-300">
                    <option>All Types</option>
                    <option>SUV</option>
                    <option>Car</option>
                    <option>Van</option>
                    <option>Bike</option>
                    <option>Electric</option>
                  </select>
                </Field>

                {/* QUICK FILTERS (new) */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-sm font-semibold text-slate-700">
                    Quick Filters
                  </div>

                  {/* With/Without driver (dropdown) */}
                  <div className="mt-3">
                    <div className="mb-1 text-xs font-semibold text-slate-600">
                      Driver Option
                    </div>
                    <select className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-slate-300">
                      <option>Any</option>
                      <option>With Driver</option>
                      <option>Without Driver</option>
                    </select>
                  </div>

                  {/* Price range (slider) */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-semibold text-slate-600">
                        Max Price (per day)
                      </div>
                      <div className="text-xs font-semibold text-[#1E3A5F]">
                        NPR 10,000
                      </div>
                    </div>
                    <input
                      type="range"
                      min="1000"
                      max="20000"
                      step="500"
                      defaultValue="10000"
                      className="mt-2 w-full  accent-[#1E3A5F]"
                    />
                    <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                      <span>NPR 1,000</span>
                      <span>NPR 20,000</span>
                    </div>
                  </div>

                  {/* Seats (radio) */}
                  <div className="mt-4">
                    <div className="mb-2 text-xs font-semibold text-slate-600 ">
                      Seats
                    </div>
                    <div className="grid grid-cols-2 gap-2 accent-[#1E3A5F]">
                      <RadioPill name="seats" label="Any" defaultChecked />
                      <RadioPill name="seats" label="2-4 Seats" />
                      <RadioPill name="seats" label="5 Seats" />
                      <RadioPill name="seats" label="7+ Seats" />
                    </div>
                  </div>

                  {/* Transmission (radio) */}
                  <div className="mt-4">
                    <div className="mb-2 text-xs font-semibold text-slate-600">
                      Transmission
                    </div>
                    <div className="grid grid-cols-2 gap-2 accent-[#1E3A5F]">
                      <RadioPill
                        name="transmission"
                        label="Any"
                        defaultChecked
                      />
                      <RadioPill name="transmission" label="Manual" />
                      <RadioPill name="transmission" label="Automatic" />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="w-full rounded-xl bg-[#1E3A5F] px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </aside>

          {/* RIGHT: Results */}
          <main className="lg:col-span-9">
            {/* Results header */}
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="text-sm font-semibold text-[#1E3A5F]">
                    156 vehicles found{" "}
                    <span className="font-normal text-slate-500">
                      in Kathmandu • Dec 20 - Dec 23, 2025
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
                  Sort by:{" "}
                  <span className="font-semibold text-[#1E3A5F]">
                    Recommended
                  </span>
                </div>
              </div>
            </div>

            {/* Listing grid */}
            <div className="mt-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {vehicles.map((v) => (
                  <VehicleCard key={v.id} v={v} />
                ))}
              </div>
            </div>

            {/* Pagination */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="text-sm text-slate-500">
                  Showing 1-9 of 156 vehicles
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <PageBtn>Prev</PageBtn>
                  <PageBtn active>1</PageBtn>
                  <PageBtn>2</PageBtn>
                  <PageBtn>3</PageBtn>
                  <PageBtn>4</PageBtn>
                  <PageBtn>Next</PageBtn>
                </div>
              </div>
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

function RadioPill({ name, label, defaultChecked }) {
  return (
    <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer">
      <input
        type="radio"
        name={name}
        defaultChecked={defaultChecked}
        className="h-4 w-4"
      />
      <span className="text-sm font-medium">{label}</span>
    </label>
  );
}

function VehicleCard({ v }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden hover:shadow-lg transition">
      <div className="h-44 w-full bg-slate-100 border-b border-slate-200 grid place-items-center text-sm text-slate-400">
        Image
      </div>

      <div className="p-4 flex flex-col justify-between h-65">
        <div>
          <h3 className="text-base font-semibold text-[#1E3A5F]">{v.name}</h3>
          <p className="mt-1 text-xs text-slate-500">{v.subtitle}</p>

          <div className="mt-2 text-sm font-semibold text-[#1E3A5F]">
            {v.rating}
            <span className="ml-1 text-xs text-slate-500">
              ({v.reviews} reviews)
            </span>
          </div>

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

        <div className="mt-4">
          <div className="text-lg font-semibold text-[#1E3A5F]">
            {v.price}
            <span className="text-xs font-medium text-slate-500"> /day</span>
          </div>

          <button
            type="button"
            className="mt-3 w-full rounded-xl bg-[#1E3A5F] px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  );
}

function PageBtn({ children, active }) {
  return (
    <button
      type="button"
      className={`h-10 w-10 rounded-lg border text-sm font-semibold ${
        active
          ? "border-[#1E3A5F] bg-[#1E3A5F] text-white"
          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
      }`}
    >
      {children}
    </button>
  );
}

export default VehiclesList;
