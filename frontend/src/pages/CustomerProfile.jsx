import React from "react";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

const CustomerProfile = () => {
  const { user, token } = useSelector((state) => state.auth);

  // If not logged in, redirect
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // If logged in but user not loaded yet (rare, but safe)
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading profile...</p>
      </div>
    );
  }

  // Optional: allow only customer to view this profile page
  if (user.role !== "customer") {
    return <Navigate to="/unauthorized" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex justify-center px-4 py-10">
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-md border border-gray-200 p-8">
        <h2 className="text-2xl font-bold text-[#1E3A5F] mb-6">
          My Profile (Customer)
        </h2>

        <div className="space-y-4">
          <ProfileRow label="First Name" value={user.firstName} />
          <ProfileRow label="Last Name" value={user.lastName} />
          <ProfileRow label="Email" value={user.email} />
          <ProfileRow label="Role" value={user.role} />
          <ProfileRow label="Status" value={user.status} />
        </div>
      </div>
    </div>
  );
};

const ProfileRow = ({ label, value }) => {
  return (
    <div className="flex justify-between items-center border-b pb-3">
      <p className="text-sm font-semibold text-gray-600">{label}</p>
      <p className="text-sm text-gray-900">{value || "-"}</p>
    </div>
  );
};

export default CustomerProfile;
