import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import VehicleCard from "../../components/widgets/VehicleCard";

const API_BASE = "http://localhost:8080/api";

const CustomerFavorites = () => {
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      setPageError("");

      const res = await axios.get(`${API_BASE}/favorites`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setFavorites(res.data.favorites || []);
    } catch (err) {
      setPageError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) return;
    fetchFavorites();
  }, [token]);

  if (loading) {
    return (
      <div className="flex-1 p-8 bg-gray-50 min-h-screen">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          Loading favorites...
        </div>
      </div>
    );
  }

  if (pageError) {
    return (
      <div className="flex-1 p-8 bg-gray-50 min-h-screen">
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-rose-700">
          {pageError}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 bg-gray-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">My Favorites</h1>
        <p className="text-sm text-slate-500 mt-1">
          Vehicles you saved for later
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        {favorites.length === 0 ? (
          <div className="text-center py-12">
            <h2 className="text-xl font-semibold text-slate-700">
              No favorite vehicles yet
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Start adding vehicles to your favorites and they will appear here.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-5">
              <p className="text-sm text-slate-500">
                {favorites.length} favorite
                {favorites.length > 1 ? "s" : ""} found
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {favorites.map((fav) => (
                <VehicleCard
                  key={fav.id}
                  vehicle={{
                    ...fav.vehicle,
                    isFavorite: true,
                  }}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CustomerFavorites;
