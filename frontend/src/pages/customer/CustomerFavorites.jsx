import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import VehicleCard from "../../components/widgets/VehicleCard";
import {
  CustomerPanelShell,
  CustomerSurface,
} from "../../components/common/CustomerPanelShell";
import DashboardPagination from "../../components/common/DashboardPagination";

const API_BASE = "http://localhost:8080/api";
const ITEMS_PER_PAGE = 6;

const CustomerFavorites = () => {
  const nav = useNavigate();
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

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
    if (!token) {
      setLoading(false);
      return;
    }

    fetchFavorites();
  }, [token]);

  useEffect(() => {
    setCurrentPage(1);
  }, [favorites.length]);

  const totalPages = Math.max(1, Math.ceil(favorites.length / ITEMS_PER_PAGE));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedFavorites = favorites.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  const handleFavoriteChange = ({ vehicleId, isFavorite }) => {
    if (isFavorite) return;

    setFavorites((prev) =>
      prev.filter(
        (favorite) =>
          Number(favorite.vehicleId) !== Number(vehicleId) &&
          Number(favorite.vehicle?.id) !== Number(vehicleId),
      ),
    );
  };

  if (loading) {
    return (
      <div className="flex-1 min-h-screen bg-[var(--wd-bg)] p-5 md:p-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          Loading favorites...
        </div>
      </div>
    );
  }

  if (pageError) {
    return (
      <div className="flex-1 min-h-screen bg-[var(--wd-bg)] p-5 md:p-8">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-700">
          {pageError}
        </div>
      </div>
    );
  }

  return (
    <CustomerPanelShell
      title="My Favorites"
      description="Keep track of vehicles you want to compare, revisit, or book later."
      stats={[
        {
          label: "Saved Vehicles",
          value: favorites.length,
        },
        {
          label: "Ready to Review",
          value: favorites.length ? "Yes" : "No",
        },
      ]}
      actions={
        <button
          type="button"
          onClick={() => nav("/vehicles")}
          className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#1E3A5F] transition hover:bg-slate-100"
        >
          Browse Vehicles
        </button>
      }
    >
      <CustomerSurface
        title="Saved Vehicles"
        description={`${favorites.length} favorite${favorites.length === 1 ? "" : "s"} in your list`}
      >
        {favorites.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <h2 className="text-xl font-semibold text-slate-700">
              No favorite vehicles yet
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Start adding vehicles to your favorites and they will appear here.
            </p>
            <button
              type="button"
              onClick={() => nav("/vehicles")}
              className="mt-5 rounded-xl bg-[#1E3A5F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Browse Vehicles
            </button>
          </div>
        ) : (
          <div className="p-6">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {paginatedFavorites.map((fav) => (
                <VehicleCard
                  key={fav.id}
                  vehicle={{
                    ...fav.vehicle,
                    isFavorite: true,
                  }}
                  onFavoriteChange={handleFavoriteChange}
                />
              ))}
            </div>
          </div>
        )}
        <DashboardPagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          totalItems={favorites.length}
          pageSize={ITEMS_PER_PAGE}
          itemLabel="favorites"
        />
      </CustomerSurface>
    </CustomerPanelShell>
  );
};

export default CustomerFavorites;
