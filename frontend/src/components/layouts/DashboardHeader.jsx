import React from "react";
import { useSelector } from "react-redux";
import NotificationBell from "../common/NotificationBell";

const getInitials = (firstName, lastName) => {
  const first = firstName?.[0] || "";
  const last = lastName?.[0] || "";
  return `${first}${last}`.toUpperCase() || "U";
};

const DashboardHeader = () => {
  const user = useSelector((state) => state.auth.user);

  return (
    <div className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="px-5 py-2 md:px-8">
        <div className="flex justify-end">
          <div className="flex items-center gap-2">
            <NotificationBell />

            <div className="inline-flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100">
              {user?.image ? (
                <img
                  src={user.image}
                  alt="Profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-sm font-bold text-[#1E3A5F]">
                  {getInitials(user?.firstName, user?.lastName)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHeader;
