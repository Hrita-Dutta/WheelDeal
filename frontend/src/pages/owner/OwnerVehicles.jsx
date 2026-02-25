import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const OwnerVehicles = () => {
  const nav = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All Status");
  const [selectedType, setSelectedType] = useState("All Types");

  const vehicles = useMemo(
    () => [
      {
        id: 1,
        name: "Toyota Fortuner",
        type: "SUV",
        price: "Rs. 12,000/day",
        status: "Available",
        bookings: 48,
        rating: 4.8,
        plate: "BA 2 CHA 1234",
      },
      {
        id: 2,
        name: "Hyundai Creta",
        type: "SUV",
        price: "Rs. 6,000/day",
        status: "Booked",
        bookings: 39,
        rating: 4.7,
        plate: "BA 1 CHA 9876",
      },
      {
        id: 3,
        name: "Toyota Hiace",
        type: "Van",
        price: "Rs. 10,000/day",
        status: "Maintenance",
        bookings: 22,
        rating: 4.6,
        plate: "BA 3 CHA 2222",
      },
      {
        id: 4,
        name: "Royal Enfield Classic",
        type: "Bike",
        price: "Rs. 1,500/day",
        status: "Available",
        bookings: 64,
        rating: 4.9,
        plate: "BA 4 PA 5555",
      },
    ],
    [],
  );

  const statusStyle = (status) => {
    switch (status) {
      case "Available":
        return "bg-green-100 text-green-700";
      case "Booked":
        return "bg-yellow-100 text-yellow-700";
      case "Maintenance":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // filter logic
  const filteredVehicles = vehicles.filter((v) => {
    const matchesSearch =
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.plate.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType =
      selectedType === "All Types" ? true : v.type === selectedType;

    const matchesStatus =
      selectedStatus === "All Status" ? true : v.status === selectedStatus;

    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <div className="flex-1 p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">My Vehicles</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your listed vehicles for rent
          </p>
        </div>

        <button
          onClick={() => nav("/owner/vehicles/add")}
          className="px-6 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors"
        >
          + Add Vehicle
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-lg p-6 mb-6 shadow-sm">
        <div className="flex flex-col lg:flex-row items-center gap-4">
          <div className="flex-1 w-full">
            <input
              type="text"
              placeholder="Search by vehicle name or plate number"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 w-full lg:w-auto"
          >
            <option>All Types</option>
            <option>SUV</option>
            <option>Car</option>
            <option>Van</option>
            <option>Bike</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 w-full lg:w-auto"
          >
            <option>All Status</option>
            <option>Available</option>
            <option>Booked</option>
            <option>Maintenance</option>
          </select>
        </div>
      </div>

      {/* Vehicles Table */}
      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-6">
          <h2 className="text-xl font-bold text-slate-800 mb-6">
            Listed Vehicles
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="text-left border-b">
                  <th className="pb-4 text-sm font-medium text-gray-600">
                    Vehicle
                  </th>
                  <th className="pb-4 text-sm font-medium text-gray-600">
                    Type
                  </th>
                  <th className="pb-4 text-sm font-medium text-gray-600">
                    Plate
                  </th>
                  <th className="pb-4 text-sm font-medium text-gray-600">
                    Price
                  </th>
                  <th className="pb-4 text-sm font-medium text-gray-600">
                    Status
                  </th>
                  <th className="pb-4 text-sm font-medium text-gray-600">
                    Bookings
                  </th>
                  <th className="pb-4 text-sm font-medium text-gray-600">
                    Rating
                  </th>
                  <th className="pb-4 text-sm font-medium text-gray-600">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredVehicles.map((v) => (
                  <tr key={v.id} className="border-b last:border-b-0">
                    <td className="py-4 font-medium text-slate-700">
                      {v.name}
                    </td>
                    <td className="py-4 text-gray-600 text-sm">{v.type}</td>
                    <td className="py-4 text-gray-600 text-sm">{v.plate}</td>
                    <td className="py-4 font-semibold text-green-600">
                      {v.price}
                    </td>
                    <td className="py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${statusStyle(
                          v.status,
                        )}`}
                      >
                        {v.status}
                      </span>
                    </td>
                    <td className="py-4 text-gray-600 text-sm">{v.bookings}</td>
                    <td className="py-4 text-gray-600 text-sm">{v.rating}</td>
                    <td className="py-4 flex gap-3">
                      <button
                        onClick={() => nav(`/owner/vehicles/edit/${v.id}`)}
                        className="text-sm font-semibold text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => alert("Later: call delete API")}
                        className="text-sm font-semibold text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredVehicles.length === 0 && (
              <div className="text-center py-10 text-gray-500">
                No vehicles found.
              </div>
            )}
          </div>
        </div>

        {/* Pagination placeholder */}
        <div className="px-6 py-4 border-t flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Showing {filteredVehicles.length} vehicles
          </p>
          <div className="flex items-center gap-2">
            <button className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 text-gray-600">
              Prev
            </button>
            <button className="px-4 py-2 rounded-lg bg-slate-800 text-white font-medium">
              1
            </button>
            <button className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 text-gray-600">
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OwnerVehicles;
