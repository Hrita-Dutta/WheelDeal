import React from "react";
import { useNavigate } from "react-router-dom";

const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white shadow-lg rounded-2xl p-10 text-center max-w-md w-full">
        <h1 className="text-6xl font-bold text-red-600 mb-4">403</h1>
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">
          Access Denied
        </h2>
        <p className="text-gray-600 mb-6">
          You do not have permission to access this page.
        </p>

        <button
          onClick={() => navigate("/")}
          className="bg-[#FF6D3A]/80 hover:bg-[#FF6D3A] text-white px-6 py-3 rounded-lg font-semibold transition"
        >
          Go Back Home
        </button>
      </div>
    </div>
  );
};

export default Unauthorized;
