import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const OwnerAddVehicle = () => {
  const nav = useNavigate();

  const [form, setForm] = useState({
    title: "",
    type: "SUV",
    pricePerDay: "",
    city: "",
    plate: "",
    status: "Available",
    description: "",
  });

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log(form);
    nav("/owner/vehicles");
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-slate-800">Add Vehicle</h1>
      <p className="text-sm text-gray-500 mt-1">Create a new vehicle listing</p>

      <form
        onSubmit={handleSubmit}
        className="mt-6 bg-white p-6 rounded-lg shadow-sm space-y-4 max-w-2xl"
      >
        <input
          name="title"
          placeholder="Vehicle Name"
          value={form.title}
          onChange={handleChange}
          className="w-full px-4 py-2 border rounded-lg"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <select
            name="type"
            value={form.type}
            onChange={handleChange}
            className="px-4 py-2 border rounded-lg"
          >
            <option>SUV</option>
            <option>Car</option>
            <option>Van</option>
            <option>Bike</option>
          </select>

          <input
            name="plate"
            placeholder="Plate Number"
            value={form.plate}
            onChange={handleChange}
            className="px-4 py-2 border rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            name="pricePerDay"
            placeholder="Price Per Day"
            value={form.pricePerDay}
            onChange={handleChange}
            className="px-4 py-2 border rounded-lg"
          />

          <input
            name="city"
            placeholder="City"
            value={form.city}
            onChange={handleChange}
            className="px-4 py-2 border rounded-lg"
          />
        </div>

        <textarea
          name="description"
          placeholder="Description"
          rows="4"
          value={form.description}
          onChange={handleChange}
          className="w-full px-4 py-2 border rounded-lg"
        />

        <button className="w-full py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600">
          Add Vehicle
        </button>
      </form>
    </div>
  );
};

export default OwnerAddVehicle;
