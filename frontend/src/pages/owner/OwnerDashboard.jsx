// import React from "react";

// const OwnerDashboard = () => {
//   const stats = [
//     { label: "Total Vehicles", value: "12" },
//     { label: "Active Bookings", value: "8" },
//     { label: "Completed Trips", value: "145" },
//     { label: "Total Earnings", value: "Rs. 4.8L" },
//   ];

//   const bookings = [
//     {
//       vehicle: "Toyota Fortuner",
//       customer: "Suman Karki",
//       dates: "Feb 10 - Feb 14",
//       status: "Active",
//     },
//     {
//       vehicle: "Hyundai Creta",
//       customer: "Rita Gurung",
//       dates: "Feb 2 - Feb 5",
//       status: "Completed",
//     },
//   ];

//   return (
//     <div className="flex-1 p-8 bg-gray-50 min-h-screen">
//       <h1 className="text-3xl font-bold text-slate-800 mb-8">
//         Owner Dashboard
//       </h1>

//       {/* Stats */}
//       <div className="grid grid-cols-4 gap-6 mb-8">
//         {stats.map((stat, index) => (
//           <div key={index} className="bg-white rounded-lg p-6 shadow-sm">
//             <p className="text-sm text-gray-500 mb-1">{stat.label}</p>
//             <p className="text-3xl font-bold text-slate-800">{stat.value}</p>
//           </div>
//         ))}
//       </div>

//       {/* Recent Bookings */}
//       <div className="bg-white rounded-lg p-6 shadow-sm">
//         <h2 className="text-xl font-bold text-slate-800 mb-6">
//           Recent Bookings
//         </h2>

//         <table className="w-full">
//           <thead>
//             <tr className="border-b text-left text-sm text-gray-600">
//               <th className="pb-3">Vehicle</th>
//               <th className="pb-3">Customer</th>
//               <th className="pb-3">Dates</th>
//               <th className="pb-3">Status</th>
//             </tr>
//           </thead>
//           <tbody>
//             {bookings.map((b, i) => (
//               <tr key={i} className="border-b last:border-0">
//                 <td className="py-4 font-medium">{b.vehicle}</td>
//                 <td className="py-4">{b.customer}</td>
//                 <td className="py-4 text-sm text-gray-600">{b.dates}</td>
//                 <td className="py-4">
//                   <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs">
//                     {b.status}
//                   </span>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// };

// export default OwnerDashboard;

// OwnerDashboard.jsx
import React from "react";

const OwnerDashboard = () => {
  const stats = [
    { label: "My Vehicles", value: "12" },
    { label: "Available Today", value: "7" },
    { label: "Active Bookings", value: "4" },
    { label: "Pending Requests", value: "3" },
    { label: "This Month Earnings", value: "Rs. 82,500" },
    { label: "Avg Rating", value: "4.7" },
  ];

  const bookingRequests = [
    {
      customer: "Suman Karki",
      vehicle: "Toyota Fortuner",
      dates: "Feb 12 - Feb 15",
      amount: "Rs. 36,000",
      status: "Pending",
    },
    {
      customer: "Rita Gurung",
      vehicle: "Hyundai Creta",
      dates: "Feb 18 - Feb 20",
      amount: "Rs. 12,000",
      status: "Pending",
    },
  ];

  const activeBookings = [
    {
      customer: "Hari Bahadur",
      vehicle: "Toyota Hiace",
      dates: "Feb 10 - Feb 13",
      amount: "Rs. 24,000",
      status: "Active",
    },
    {
      customer: "Nisha Shrestha",
      vehicle: "Royal Enfield Classic",
      dates: "Feb 11 - Feb 12",
      amount: "Rs. 2,000",
      status: "Active",
    },
  ];

  const topVehicles = [
    { name: "Toyota Fortuner", trips: 48, earning: "Rs. 2.1L", rating: 4.8 },
    { name: "Hyundai Creta", trips: 39, earning: "Rs. 1.4L", rating: 4.7 },
    { name: "Toyota Hiace", trips: 22, earning: "Rs. 1.1L", rating: 4.6 },
  ];

  const quickActions = [
    { label: "+ Add New Vehicle", color: "bg-orange-100 text-orange-700" },
    { label: "Manage Vehicles", color: "bg-slate-100 text-slate-700" },
    { label: "View Bookings", color: "bg-blue-100 text-blue-700" },
  ];

  const statusPill = (status) => {
    switch (status) {
      case "Active":
        return "bg-green-100 text-green-700";
      case "Pending":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="flex-1 p-8 bg-gray-50 min-h-screen">
      <div className="flex flex-col gap-2 mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Owner Dashboard</h1>
        <p className="text-sm text-gray-500">
          Overview of your vehicle listings, bookings and earnings
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-6 gap-6 mb-8">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white rounded-lg p-6 shadow-sm">
            <p className="text-sm text-gray-500 mb-1">{stat.label}</p>
            <p className="text-3xl font-bold text-slate-800">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Tables + Actions */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        {/* Booking Requests */}
        <div className="col-span-2 bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800">
              Booking Requests
            </h2>
            <button className="text-sm font-semibold text-[#FF6D3A] hover:underline">
              View All
            </button>
          </div>

          <table className="w-full">
            <thead>
              <tr className="text-left text-sm text-gray-500 border-b">
                <th className="pb-3 font-medium">Customer</th>
                <th className="pb-3 font-medium">Vehicle</th>
                <th className="pb-3 font-medium">Dates</th>
                <th className="pb-3 font-medium">Amount</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {bookingRequests.map((b, idx) => (
                <tr key={idx} className="border-b last:border-b-0">
                  <td className="py-4 font-medium text-slate-700">
                    {b.customer}
                  </td>
                  <td className="py-4 text-gray-600">{b.vehicle}</td>
                  <td className="py-4 text-gray-600 text-sm">{b.dates}</td>
                  <td className="py-4 text-green-600 font-semibold">
                    {b.amount}
                  </td>
                  <td className="py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${statusPill(
                        b.status,
                      )}`}
                    >
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-800 mb-6">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 gap-3">
            {quickActions.map((a, idx) => (
              <button
                key={idx}
                className={`py-3 px-4 rounded-lg font-medium text-sm transition-all hover:shadow-md text-left ${a.color}`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Active bookings + Top vehicles */}
      <div className="grid grid-cols-3 gap-6">
        {/* Active Bookings */}
        <div className="col-span-2 bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800">
              Active Bookings
            </h2>
            <button className="text-sm font-semibold text-[#FF6D3A] hover:underline">
              View All
            </button>
          </div>

          <table className="w-full">
            <thead>
              <tr className="text-left text-sm text-gray-500 border-b">
                <th className="pb-3 font-medium">Vehicle</th>
                <th className="pb-3 font-medium">Customer</th>
                <th className="pb-3 font-medium">Dates</th>
                <th className="pb-3 font-medium">Amount</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {activeBookings.map((b, idx) => (
                <tr key={idx} className="border-b last:border-b-0">
                  <td className="py-4 font-medium text-slate-700">
                    {b.vehicle}
                  </td>
                  <td className="py-4 text-gray-600">{b.customer}</td>
                  <td className="py-4 text-gray-600 text-sm">{b.dates}</td>
                  <td className="py-4 text-green-600 font-semibold">
                    {b.amount}
                  </td>
                  <td className="py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${statusPill(
                        b.status,
                      )}`}
                    >
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Top Performing Vehicles */}
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-800 mb-6">
            Top Vehicles
          </h2>

          <div className="space-y-4">
            {topVehicles.map((v, idx) => (
              <div key={idx} className="border border-gray-200 rounded-lg p-4">
                <div className="font-semibold text-slate-800">{v.name}</div>
                <div className="mt-2 text-sm text-gray-600 flex justify-between">
                  <span>Trips: {v.trips}</span>
                  <span>Rating: {v.rating}</span>
                </div>
                <div className="mt-2 text-sm font-semibold text-green-600">
                  Earnings: {v.earning}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboard;
