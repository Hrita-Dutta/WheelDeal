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
    <section className="bg-[#1E3A5F] flex justify-center px-4">
      <div className="py-8 w-full lg:container">
        <div className="flex bg-white rounded-2xl shadow-sm">
          <form
            onSubmit={handleSearch}
            className="flex flex-col lg:flex-row px-4 lg:px-10 py-5 gap-5 items-center w-full justify-center"
          >
            {/* Pickup Location */}
            <div className="flex flex-col gap-2 w-full lg:w-auto">
              <label className="text-[#94A3B8]">Pickup Location</label>
              <select
                name="city"
                value={formData.city}
                onChange={handleChange}
                className="bg-[#F8FAFC] px-5 py-3 rounded-2xl w-full outline-none border border-transparent focus:border-slate-300"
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

            <div className="hidden lg:block border-l h-12 border-[#E2E8F0]"></div>

            {/* Pickup Date */}
            <div className="flex flex-col gap-2 w-full lg:w-auto">
              <label className="text-[#94A3B8]">Pickup Date</label>
              <input
                type="date"
                name="startDate"
                min={today}
                value={formData.startDate}
                onChange={handleChange}
                className="bg-[#F8FAFC] px-5 py-3 rounded-2xl w-full outline-none border border-transparent focus:border-slate-300"
              />
            </div>

            <div className="hidden lg:block border-l h-12 border-[#E2E8F0]"></div>

            {/* Return Date */}
            <div className="flex flex-col gap-2 w-full lg:w-auto">
              <label className="text-[#94A3B8]">Return Date</label>
              <input
                type="date"
                name="endDate"
                min={formData.startDate || today}
                value={formData.endDate}
                onChange={handleChange}
                className="bg-[#F8FAFC] px-5 py-3 rounded-2xl w-full outline-none border border-transparent focus:border-slate-300"
              />
            </div>

            <div className="hidden lg:block border-l h-12 border-[#E2E8F0]"></div>

            {/* Vehicle Type */}
            <div className="flex flex-col gap-2 w-full lg:w-auto">
              <label className="text-[#94A3B8]">Vehicle Type</label>
              <select
                name="vehicleType"
                value={formData.vehicleType}
                onChange={handleChange}
                className="bg-[#F8FAFC] px-5 py-3 rounded-2xl w-full outline-none border border-transparent focus:border-slate-300"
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
              className="bg-[#FF6D3A] border text-white px-5 py-3 rounded-xl w-full lg:w-fit hover:bg-white hover:text-[#FF6D3A] hover:border-[#FF6D3A] transition duration-300 ease-in-out"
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
