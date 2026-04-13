import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_BASE = "http://localhost:8080/api";

const SearchVehicle = () => {
  const nav = useNavigate();

  const today = new Date().toISOString().slice(0, 10);

  const [cities, setCities] = useState([]);
  const [loadingCities, setLoadingCities] = useState(false);

  const [formData, setFormData] = useState({
    city: "",
    startDate: "",
    endDate: "",
    vehicleType: "",
  });

  useEffect(() => {
    const fetchCities = async () => {
      try {
        setLoadingCities(true);
        const res = await axios.get(`${API_BASE}/vehicles/cities`);
        setCities(res.data.cities || []);
      } catch (err) {
        console.error("Failed to fetch cities", err);
        setCities([]);
      } finally {
        setLoadingCities(false);
      }
    };

    fetchCities();
  }, []);

  useEffect(() => {
    if (!formData.startDate || !formData.endDate) return;

    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      setFormData((prev) => ({
        ...prev,
        endDate: "",
      }));
    }
  }, [formData.startDate, formData.endDate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();

    const params = new URLSearchParams();

    if (formData.city) params.set("city", formData.city);
    if (formData.startDate) params.set("startDate", formData.startDate);
    if (formData.endDate) params.set("endDate", formData.endDate);
    if (formData.vehicleType) params.set("vehicleType", formData.vehicleType);

    nav(`/vehicles?${params.toString()}`);
  };

  return (
    <section className="wd-hero-banner flex justify-center px-4">
      <div className="wd-page-container py-8">
        <div className="wd-card-lg flex">
          <form
            onSubmit={handleSearch}
            className="flex flex-col lg:flex-row px-4 lg:px-10 py-5 gap-5 items-center w-full justify-center"
          >
            {/* Pickup Location */}
            <div className="flex flex-col gap-2 w-full lg:w-auto">
              <label className="text-sm font-medium text-[var(--wd-text-muted)]">
                Pickup Location
              </label>
              <select
                name="city"
                value={formData.city}
                onChange={handleChange}
                className="wd-select px-5 py-3"
              >
                <option value="">
                  {loadingCities ? "Loading cities..." : "Select City"}
                </option>
                {cities.map((city, index) => (
                  <option key={index} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div className="hidden h-12 border-l border-[var(--wd-border)] lg:block"></div>

            {/* Pickup Date */}
            <div className="flex flex-col gap-2 w-full lg:w-auto">
              <label className="text-sm font-medium text-[var(--wd-text-muted)]">
                Pickup Date
              </label>
              <input
                type="date"
                name="startDate"
                min={today}
                value={formData.startDate}
                onChange={handleChange}
                className="wd-input px-5 py-3"
              />
            </div>

            <div className="hidden h-12 border-l border-[var(--wd-border)] lg:block"></div>

            {/* Return Date */}
            <div className="flex flex-col gap-2 w-full lg:w-auto">
              <label className="text-sm font-medium text-[var(--wd-text-muted)]">
                Return Date
              </label>
              <input
                type="date"
                name="endDate"
                min={formData.startDate || today}
                value={formData.endDate}
                onChange={handleChange}
                className="wd-input px-5 py-3"
              />
            </div>

            <div className="hidden h-12 border-l border-[var(--wd-border)] lg:block"></div>

            {/* Vehicle Type */}
            <div className="flex flex-col gap-2 w-full lg:w-auto">
              <label className="text-sm font-medium text-[var(--wd-text-muted)]">
                Vehicle Type
              </label>
              <select
                name="vehicleType"
                value={formData.vehicleType}
                onChange={handleChange}
                className="wd-select px-5 py-3"
              >
                <option value="">Select Vehicle</option>
                <option value="car">Car</option>
                <option value="suv">SUV</option>
                <option value="van">Van</option>
                <option value="bike">Bike</option>
              </select>
            </div>

            {/* Search Button */}
            <button
              type="submit"
              className="wd-btn-primary w-full px-5 py-3 text-sm lg:w-fit"
            >
              Search Vehicles
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default SearchVehicle;
