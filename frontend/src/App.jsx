import React from "react";
import { Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import MainLayout from "./components/layouts/MainLayout";
import Home from "./pages/Home";
import AuthLayout from "./components/layouts/AuthLayout";
import Register from "./pages/auth/Register";
import Login from "./pages/auth/Login";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import FAQ from "./pages/FAQ";
import DashboardLayout from "./components/layouts/DashboardLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import UsersManagement from "./pages/admin/UsersManagement";
import UserDetails from "./pages/admin/UserDetails";
import VehicleDetails from "./pages/VehicleDetails";
import VehiclesList from "./pages/VehiclesList";
import OwnerDashboard from "./pages/owner/OwnerDashboard";
import OwnerVehicles from "./pages/owner/OwnerVehicles";
import Bookings from "./pages/Bookings";
import ProtectedRoute from "./components/layouts/ProtectedRoute";
import Unauthorized from "./pages/Unauthorized";
import OwnerBookings from "./pages/owner/OwnerBookings";
import OwnerEarnings from "./pages/owner/OwnerEarnings";
import OwnerReviews from "./pages/owner/OwnerReviews";
import OwnerSettings from "./pages/owner/OwnerSettings";
import AddVehicle from "./pages/owner/OwnerAddVehicle";
import KhaltiCallback from "./pages/KhaltiCallback";
import KhaltiReturn from "./pages/KhaltiReturn";
import BookingDetails from "./pages/BookingDetails";
import AdminVehicles from "./pages/admin/AdminVehicles";
import OwnerProfile from "./pages/owner/OwnerProfile";
import CustomerProfile from "./pages/customer/CustomerProfile";
import CustomerSettings from "./pages/customer/CustomerSettings";
import CustomerPayments from "./pages/customer/CustomerPayments";
import CustomerDashboard from "./pages/customer/CustomerDashboard";
import CustomerFavorites from "./pages/customer/CustomerFavorites";
import RoleRedirect from "./components/layouts/RoleRedirect";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminProfile from "./pages/admin/AdminProfile";
import CustomerNotifications from "./pages/customer/CustomerNotifications";
import OwnerNotifications from "./pages/owner/OwnerNotifications";

const App = () => {
  return (
    <>
      <Routes>
        {/* Main Layout */}
        <Route
          element={
            <RoleRedirect>
              <MainLayout />
            </RoleRedirect>
          }
        >
          <Route index element={<Home />} />
          <Route path="about" element={<AboutUs />} />
          <Route path="contact" element={<ContactUs />} />
          <Route path="faq" element={<FAQ />} />
          <Route path="vehicles" element={<VehiclesList />} />
          <Route path="vehicles/:id" element={<VehicleDetails />} />
          <Route path="bookings" element={<Bookings />} />
          <Route path="/bookings/:id" element={<BookingDetails />} />
          <Route path="/khalti/callback" element={<KhaltiCallback />} />
          <Route path="/khalti/return" element={<KhaltiReturn />} />
        </Route>
        <Route path="unauthorized" element={<Unauthorized />} />

        {/* Auth Layout */}
        <Route element={<AuthLayout />}>
          <Route path="register" element={<Register />} />
          <Route path="login" element={<Login />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            {/* Admin only */}
            <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
              <Route path="admin/dashboard" element={<AdminDashboard />} />
              <Route path="admin/users" element={<UsersManagement />} />
              <Route path="admin/users/:id" element={<UserDetails />} />
              <Route path="admin/vehicles" element={<AdminVehicles />} />
              <Route path="admin/profile" element={<AdminProfile />} />
              <Route path="admin/settings" element={<AdminSettings />} />
            </Route>

            {/* Customer only */}
            <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
              <Route path="customer/profile" element={<CustomerProfile />} />
              <Route path="customer/settings" element={<CustomerSettings />} />
              <Route path="customer/payments" element={<CustomerPayments />} />
              <Route
                path="customer/notifications"
                element={<CustomerNotifications />}
              />
              <Route
                path="customer/favorites"
                element={<CustomerFavorites />}
              />
              <Route
                path="customer/dashboard"
                element={<CustomerDashboard />}
              />
            </Route>

            {/* Owner only */}
            <Route element={<ProtectedRoute allowedRoles={["owner"]} />}>
              <Route path="owner/dashboard" element={<OwnerDashboard />} />
              <Route path="owner/vehicles" element={<OwnerVehicles />} />
              <Route path="owner/vehicles/add" element={<AddVehicle />} />
              <Route path="owner/vehicles/edit/:id" element={<AddVehicle />} />
              <Route path="owner/bookings" element={<OwnerBookings />} />
              <Route path="owner/earnings" element={<OwnerEarnings />} />
              <Route path="owner/reviews" element={<OwnerReviews />} />
              <Route path="owner/settings" element={<OwnerSettings />} />
              <Route path="owner/profile" element={<OwnerProfile />} />
              <Route
                path="owner/notifications"
                element={<OwnerNotifications />}
              />
            </Route>
          </Route>
        </Route>
      </Routes>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="colored"
      />
    </>
  );
};

export default App;
