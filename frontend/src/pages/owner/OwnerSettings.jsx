import React from "react";

const OwnerSettings = () => {
  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-slate-800">Settings</h1>

      <div className="bg-white rounded-lg shadow-sm mt-6 p-6 space-y-6 max-w-xl">
        <div>
          <p className="font-semibold text-slate-700 mb-2">Change Password</p>
          <input
            type="password"
            placeholder="New Password"
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>

        <div>
          <p className="font-semibold text-slate-700 mb-2">
            Notification Preferences
          </p>
          <label className="flex items-center gap-2">
            <input type="checkbox" />
            Email Notifications
          </label>
        </div>

        <button className="px-6 py-2 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600">
          Save Changes
        </button>
      </div>
    </div>
  );
};

export default OwnerSettings;
