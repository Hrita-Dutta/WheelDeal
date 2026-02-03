import React, { useMemo, useState } from "react";
import PageHeader from "../components/common/PageHeader";

const VehicleDetails = () => {
  const thumbs = useMemo(
    () =>
      Array.from({ length: 6 }).map((_, i) => ({
        id: i + 1,
        label: `Turn ${i + 1}`,
      })),
    [],
  );
  const [activeThumb, setActiveThumb] = useState(1);

  const similar = useMemo(
    () => [
      { name: "Toyota Hilux", year: "2023", price: "NPR 7,500", rating: "4.7" },
      {
        name: "Mahindra XUV500",
        year: "2022",
        price: "NPR 8,500",
        rating: "4.5",
      },
      { name: "Ford Everest", year: "2022", price: "NPR 9,000", rating: "4.3" },
      { name: "Isuzu MU-X", year: "2023", price: "NPR 8,000", rating: "4.4" },
    ],
    [],
  );

  return (
    <>
      {/* Top bar */}
      <PageHeader />
      <hr className="border-[#ebebeb] w-6xl mx-auto" />
      <div className=" min-h-screen bg-slate-50">
        {/* Main */}
        <div className="mx-auto container  py-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left content */}
            <div className="lg:col-span-8 space-y-6">
              {/* Gallery */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                  <div className="flex h-65 items-center justify-center text-slate-400 sm:h-85">
                    <div className="text-center">
                      <div className="text-sm">Main Vehicle Image</div>
                      <div className="mt-2 text-xs">
                        Active:{" "}
                        {thumbs.find((t) => t.id === activeThumb)?.label}
                      </div>
                    </div>
                  </div>

                  {/* gallery controls */}
                  <button
                    type="button"
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow hover:bg-white"
                    aria-label="Previous image"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow hover:bg-white"
                    aria-label="Next image"
                  >
                    ›
                  </button>

                  <div className="absolute bottom-3 right-3 rounded-md bg-slate-900/70 px-2 py-1 text-xs text-white">
                    1 / 13
                  </div>
                </div>

                {/* Thumbs / turns */}
                <div className="mt-4 flex items-center gap-2">
                  <div className="flex flex-1 gap-2 overflow-x-auto pb-1">
                    {thumbs.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveThumb(t.id)}
                        className={[
                          "min-w-[84px] rounded-lg border px-3 py-2 text-xs font-medium",
                          activeThumb === t.id
                            ? "border-slate-900 bg-slate-900 text-white"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
                        ].join(" ")}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    +1
                  </button>
                </div>
              </div>

              {/* Title */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-md bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-700">
                      Popular
                    </div>
                    <h1 className="mt-2 text-2xl font-semibold text-slate-900">
                      Toyota Land Cruiser Prado
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                      2023 Model • TX-L Grade • White
                    </p>
                  </div>

                  <div className="hidden sm:flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                    <span className="text-sm font-semibold text-slate-900">
                      4.8
                    </span>
                    <span className="text-amber-500">★★★★★</span>
                    <span className="text-xs text-slate-500">
                      (124 reviews)
                    </span>
                  </div>
                </div>
              </div>

              {/* Specifications */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="text-sm font-semibold text-slate-900">
                  Specifications
                </h2>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <SpecCard label="Seats" value="7 Passengers" />
                  <SpecCard label="Fuel Type" value="Diesel" />
                  <SpecCard label="Transmission" value="Automatic" />
                  <SpecCard label="Climate" value="AC / Heater" />
                </div>
              </div>

              {/* About
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="text-sm font-semibold text-slate-900">
                  About This Vehicle
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  The Toyota Land Cruiser Prado is perfect for family trips and
                  adventure tours across Nepal. With spacious seating, a refined
                  interior, and strong off-road capability, it’s built for both
                  city driving and rugged terrain.
                </p>
                <button
                  type="button"
                  className="mt-3 text-sm font-semibold text-rose-600 hover:underline"
                >
                  Read more →
                </button>
              </div> */}

              {/* Owner */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="text-sm font-semibold text-slate-900">
                  Vehicle Owner
                </h2>
                <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-slate-900 text-white grid place-items-center text-sm font-semibold">
                      RT
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-900">
                        Rajesh Transport Services
                      </div>
                      <div className="text-xs text-slate-500">
                        Response rate 98% • Response time within 1 hour
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    Contact Owner
                  </button>
                </div>
              </div>

              {/* Reviews */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="text-sm font-semibold text-slate-900">
                  Customer Reviews
                </h2>

                <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-12">
                  <div className="sm:col-span-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-end gap-2">
                      <div className="text-3xl font-semibold text-slate-900">
                        4.8
                      </div>
                      <div className="pb-1 text-amber-500">★★★★★</div>
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      Based on 124 reviews
                    </div>
                  </div>

                  <div className="sm:col-span-8 space-y-2">
                    <RatingBar stars="5" pct={75} />
                    <RatingBar stars="4" pct={18} />
                    <RatingBar stars="3" pct={5} />
                    <RatingBar stars="2" pct={1} />
                    <RatingBar stars="1" pct={1} />
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  <ReviewCard
                    name="Sita Thapa"
                    date="December 8, 2025"
                    text="Excellent vehicle and very professional driver. Made our Mustang trip unforgettable. The vehicle was clean and well-maintained."
                  />
                  <ReviewCard
                    name="Hari Bahadur"
                    date="November 30, 2025"
                    text="Good vehicle, comfortable ride. Minor delay in pickup but overall satisfied with the service. Would book again for sure."
                  />
                </div>
              </div>

              {/* Similar */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Similar Vehicles You May Like
                  </h2>
                  <button
                    type="button"
                    className="text-sm font-semibold text-rose-600 hover:underline"
                  >
                    View All →
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {similar.map((v) => (
                    <div
                      key={v.name}
                      className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                    >
                      <div className="h-28 bg-slate-50 grid place-items-center text-xs text-slate-400">
                        Image
                      </div>
                      <div className="p-3">
                        <div className="text-sm font-semibold text-slate-900">
                          {v.name}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                          {v.year} • ⭐ {v.rating}
                        </div>
                        <div className="mt-2 text-sm font-semibold text-slate-900">
                          {v.price} /day
                        </div>
                        <button
                          type="button"
                          className="mt-3 w-full rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right booking card */}
            <div className="lg:col-span-4">
              <div className="sticky top-6 rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-end justify-between">
                  <div className="text-sm font-semibold text-slate-900">
                    NPR 8,500
                  </div>
                  <div className="text-xs text-slate-500">/day</div>
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  Driver fee: NPR 1,500/day
                </div>

                <div className="mt-5 space-y-3">
                  <Field label="Pickup Date">
                    <input
                      type="date"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-300"
                      defaultValue="2025-12-10"
                    />
                  </Field>

                  <Field label="Return Date">
                    <input
                      type="date"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-300"
                      defaultValue="2025-12-23"
                    />
                  </Field>

                  <Field label="Rental Type">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white"
                      >
                        With Driver
                      </button>
                      <button
                        type="button"
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                      >
                        Without Driver
                      </button>
                    </div>
                  </Field>

                  <Field label="Pickup Location">
                    <select className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-slate-300">
                      <option>Kathmandu, Boudha</option>
                      <option>Lalitpur, Jawalakhel</option>
                      <option>Bhaktapur, Suryabinayak</option>
                    </select>
                  </Field>
                </div>

                <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">
                      Daily Rate (x 13 days)
                    </span>
                    <span className="font-semibold text-slate-900">
                      NPR 110,500
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-slate-600">
                      Driver Fee (x 13 days)
                    </span>
                    <span className="font-semibold text-slate-900">
                      NPR 19,500
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-slate-600">Security Deposit</span>
                    <span className="font-semibold text-slate-900">
                      NPR 5,000
                    </span>
                  </div>

                  <div className="mt-3 border-t border-slate-200 pt-3 flex items-center justify-between">
                    <span className="font-semibold text-slate-900">
                      Total Amount
                    </span>
                    <span className="font-semibold text-rose-600">
                      NPR 135,000
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className="mt-5 w-full rounded-xl bg-rose-500 px-4 py-3 text-sm font-semibold text-white hover:bg-rose-600"
                >
                  Book Now
                </button>

                <div className="mt-3 flex items-center justify-center gap-2 text-xs text-slate-500">
                  <span>• Free cancellation</span>
                  <span>• Instant confirmation</span>
                </div>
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

function SpecCard({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="mt-1 text-sm font-semibold text-slate-900">{value}</div>
    </div>
  );
}

function RatingBar({ stars, pct }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-10 text-xs text-slate-600">{stars}★</div>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full w-[0%] bg-slate-900"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="w-10 text-right text-xs text-slate-500">{pct}%</div>
    </div>
  );
}

function ReviewCard({ name, date, text }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-slate-900 text-white grid place-items-center text-xs font-semibold">
            {name
              .split(" ")
              .slice(0, 2)
              .map((w) => w[0])
              .join("")
              .toUpperCase()}
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900">{name}</div>
            <div className="text-xs text-slate-500">{date}</div>
          </div>
        </div>
        <div className="text-amber-500 text-sm">★★★★★</div>
      </div>

      <p className="mt-3 text-sm leading-6 text-slate-600">{text}</p>
    </div>
  );
}

export default VehicleDetails;
