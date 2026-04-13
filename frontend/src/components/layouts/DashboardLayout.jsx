import React from "react";
// import Header from "./Header";
// import Footer from "./Footer";
import { Outlet } from "react-router-dom";
// import { Sidebar } from "lucide-react";
import DynamicSidebar from "./sidebar/DynamicSidebar";

const DashboardLayout = () => {
  return (
    <div className="wd-dashboard-shell flex min-h-screen flex-col">
      {/* <Header /> */}

      <div className="flex flex-1 min-w-0">
        <DynamicSidebar />

        <main className="flex-1 min-w-0 bg-transparent">
          <Outlet />
        </main>
      </div>
      {/* <Footer /> */}
    </div>
  );
};

export default DashboardLayout;
