import React from "react";

const OwnerEarnings = () => {
  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-slate-800">Earnings</h1>
      <p className="text-sm text-gray-500 mt-1">Overview of your income</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <p className="text-gray-500 text-sm">Total Earnings</p>
          <h2 className="text-2xl font-bold text-green-600 mt-2">
            Rs. 2,45,000
          </h2>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm">
          <p className="text-gray-500 text-sm">This Month</p>
          <h2 className="text-2xl font-bold text-slate-800 mt-2">Rs. 35,000</h2>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm">
          <p className="text-gray-500 text-sm">Pending Payout</p>
          <h2 className="text-2xl font-bold text-yellow-600 mt-2">
            Rs. 10,000
          </h2>
        </div>
      </div>
    </div>
  );
};

export default OwnerEarnings;
