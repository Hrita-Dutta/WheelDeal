import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import VehicleCard from "../widgets/VehicleCard";

const API_BASE = "http://localhost:8080/api";

const FeaturedVehicles = () => {
  const nav = useNavigate();

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFeaturedVehicles = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await axios.get(`${API_BASE}/vehicles`, {
          headers: { "Cache-Control": "no-cache" },
        });

        setVehicles(res.data.vehicles || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load vehicles");
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedVehicles();
  }, []);

  const featuredVehicles = useMemo(() => {
    return vehicles.slice(0, 4);
  }, [vehicles]);

  return (
    <section className="flex justify-center py-10 px-4">
      <div className="w-full lg:container">
        {/* Top Section */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center py-8 gap-4">
          <div>
            <div className="pb-8 flex flex-col gap-3">
              <span className="text-[#FF6D3A] uppercase font-semibold">
                Top Picks
              </span>
              <h2 className="text-[#1E3A5F] text-4xl font-bold">
                Featured Vehicles
              </h2>
              <p className="text-slate-500 text-sm">
                Explore some of the best available rides right now
              </p>
            </div>
          </div>

          <div>
            <button
              onClick={() => nav("/vehicles")}
              className="border-2 border-solid border-[#1E3A5F] bg-transparent font-semibold text-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white transition duration-300 ease-in-out py-3 px-7 rounded-xl"
            >
              View All
            </button>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden animate-pulse"
              >
                <div className="h-44 bg-slate-200" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-slate-200 rounded w-2/3" />
                  <div className="h-3 bg-slate-200 rounded w-1/2" />
                  <div className="h-3 bg-slate-200 rounded w-1/3" />
                  <div className="pt-3">
                    <div className="h-10 bg-slate-200 rounded-xl w-full" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700">
            {error}
          </div>
        )}

        {/* Vehicles */}
        {!loading && !error && featuredVehicles.length > 0 && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {featuredVehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        )}

        {/* Empty */}
        {!loading && !error && featuredVehicles.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">
            No featured vehicles available right now.
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedVehicles;
