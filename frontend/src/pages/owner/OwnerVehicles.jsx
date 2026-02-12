import React from "react";

const OwnerVehicles = () => {
  const vehicles = [
    { name: "Toyota Fortuner", status: "Available", price: "Rs. 12,000/day" },
    { name: "Hyundai Creta", status: "Booked", price: "Rs. 6,000/day" },
    { name: "Royal Enfield", status: "Available", price: "Rs. 1,500/day" },
  ];

  return (
    <div className="flex-1 p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-slate-800 mb-8">My Vehicles</h1>

      <div className="bg-white rounded-lg p-6 shadow-sm">
        <table className="w-full">
          <thead>
            <tr className="border-b text-left text-sm text-gray-600">
              <th className="pb-3">Vehicle</th>
              <th className="pb-3">Price</th>
              <th className="pb-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {vehicles.map((v, i) => (
              <tr key={i} className="border-b last:border-0">
                <td className="py-4 font-medium">{v.name}</td>
                <td className="py-4">{v.price}</td>
                <td className="py-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs ${
                      v.status === "Available"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {v.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OwnerVehicles;
