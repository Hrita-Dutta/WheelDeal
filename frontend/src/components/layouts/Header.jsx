import React, { useEffect, useMemo, useState } from "react";
import logo from "../../../public/logo/logo_alt.png";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import styles from "./Header.module.css";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../../features/auth/authSlice";
import NotificationBell from "../common/NotificationBell";
import {
  clearNotificationsState,
  closeNotifications,
} from "../../features/notifications/notificationsSlice";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { user, token } = useSelector((state) => state.auth);
  const isLoggedIn = !!token;
  const storedUser = JSON.parse(localStorage.getItem("user") || "null");
  const effectiveUser = user || storedUser;
  const isCustomer = effectiveUser?.role === "customer";

  const fullName = useMemo(() => {
    const fn = effectiveUser?.firstName || "";
    const ln = effectiveUser?.lastName || "";
    return `${fn} ${ln}`.trim();
  }, [effectiveUser]);

  const initials = useMemo(() => {
    const name = fullName || "User";
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("");
  }, [fullName]);

  const closeAll = () => {
    setIsMenuOpen(false);
    setIsProfileOpen(false);
  };

  useEffect(() => {
    closeAll();
    dispatch(closeNotifications());
  }, [dispatch, location.pathname]);

  const handleLogout = () => {
    closeAll();
    dispatch(clearNotificationsState());
    dispatch(logout());
    navigate("/login");
  };

  // Desktop links
  const navLinkClass = ({ isActive }) =>
    isActive ? styles.activeLink : styles.navLink;

  // Mobile links
  const mobileNavLinkClass = ({ isActive }) =>
    [
      "block w-full rounded-xl px-4 py-3 text-sm font-semibold transition",
      isActive
        ? "bg-[var(--wd-primary-soft)] text-[var(--wd-primary)]"
        : "text-slate-700 hover:bg-slate-50",
    ].join(" ");

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur">
        <nav className="border-b border-[var(--wd-border)]">
          <div className="mx-auto w-full lg:container px-4">
            {/* lock height so row never jumps */}
            <div className="flex items-center justify-between py-3 h-16">
              {/* Logo */}
              <NavLink to="/" className="flex items-center gap-2">
                <img src={logo} alt="Logo" className="h-9 w-auto" />
              </NavLink>

              {/* Desktop Links */}
              <ul className="hidden lg:flex items-center gap-8 h-12">
                <li>
                  <NavLink to="/" end className={navLinkClass}>
                    Home
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/vehicles" className={navLinkClass}>
                    Vehicles
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/bookings" className={navLinkClass}>
                    My Bookings
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/about" className={navLinkClass}>
                    About
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/contact" className={navLinkClass}>
                    Contact
                  </NavLink>
                </li>
              </ul>

              {/* Desktop Right */}
              <div className="hidden lg:flex items-center gap-3">
                {!isLoggedIn ? (
                  <>
                    <NavLink
                      to="/register"
                      className="wd-btn-primary px-5 py-2.5 text-sm"
                    >
                      Book Now
                    </NavLink>
                    <NavLink
                      to="/login"
                      className="wd-btn-ghost px-5 py-2.5 text-sm transition"
                    >
                      Log In
                    </NavLink>
                  </>
                ) : (
                  <>
                    {isCustomer && <NotificationBell />}

                    {isProfileOpen && (
                      <button
                        type="button"
                        aria-label="Close profile menu"
                        className="fixed inset-0 z-40 cursor-default"
                        onClick={() => setIsProfileOpen(false)}
                      />
                    )}

                    <div className="relative z-50">
                      <button
                        type="button"
                        onClick={() => setIsProfileOpen((p) => !p)}
                        className="flex items-center gap-3 rounded-xl border border-[var(--wd-border)] bg-white px-3 py-2 hover:bg-[var(--wd-surface-muted)] transition"
                      >
                        {effectiveUser?.image ? (
                          <img
                            src={effectiveUser.image}
                            alt="Profile"
                            className="h-10 w-10 rounded-full object-cover border border-slate-200"
                          />
                        ) : (
                          <div className="grid h-10 w-10 place-items-center rounded-full bg-[var(--wd-primary)] text-sm font-bold text-white">
                            {initials}
                          </div>
                        )}

                        <div className="text-left leading-tight">
                          <div className="text-sm font-semibold text-[var(--wd-primary)]">
                            {fullName || "Customer"}
                          </div>
                          <div className="text-xs text-slate-500">
                            {effectiveUser?.role || "customer"}
                          </div>
                        </div>

                        <span className="text-slate-500 text-sm">▾</span>
                      </button>

                      {isProfileOpen && (
                        <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-[var(--wd-border)] bg-white shadow-lg">
                          <div className="border-b border-[var(--wd-border)] px-4 py-3">
                            <p className="text-sm font-semibold text-[var(--wd-primary)]">
                              Signed in
                            </p>
                            <p className="text-xs text-slate-500">
                              {effectiveUser?.email || "—"}
                            </p>
                          </div>

                          <div className="py-2">
                            <NavLink
                              to="/customer/dashboard"
                              className="block px-4 py-2 text-sm text-[var(--wd-primary)] hover:bg-[var(--wd-surface-muted)]"
                              onClick={() => setIsProfileOpen(false)}
                            >
                              Dashboard
                            </NavLink>

                            <NavLink
                              to="/customer/profile"
                              className="block px-4 py-2 text-sm text-[var(--wd-primary)] hover:bg-[var(--wd-surface-muted)]"
                              onClick={() => setIsProfileOpen(false)}
                            >
                              My Profile
                            </NavLink>

                            <NavLink
                              to="/customer/settings"
                              className="block px-4 py-2 text-sm text-[var(--wd-primary)] hover:bg-[var(--wd-surface-muted)]"
                              onClick={() => setIsProfileOpen(false)}
                            >
                              Settings
                            </NavLink>

                            <button
                              type="button"
                              className="w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50"
                              onClick={handleLogout}
                            >
                              Logout
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Mobile menu button */}
              <div className="flex items-center gap-2 lg:hidden">
                {isLoggedIn && isCustomer && <NotificationBell />}

                <button
                  className="inline-flex items-center justify-center rounded-xl border border-[var(--wd-border)] bg-white px-3 py-2 hover:bg-[var(--wd-surface-muted)] transition"
                  onClick={() => setIsMenuOpen((p) => !p)}
                  aria-label="Toggle menu"
                  type="button"
                >
                  <div className="flex flex-col gap-1.5">
                    <span
                      className={`block h-0.5 w-6 bg-[var(--wd-primary)] transition-transform ${
                        isMenuOpen ? "rotate-45 translate-y-2" : ""
                      }`}
                    />
                    <span
                      className={`block h-0.5 w-6 bg-[var(--wd-primary)] transition-opacity ${
                        isMenuOpen ? "opacity-0" : ""
                      }`}
                    />
                    <span
                      className={`block h-0.5 w-6 bg-[var(--wd-primary)] transition-transform ${
                        isMenuOpen ? "-rotate-45 -translate-y-2" : ""
                      }`}
                    />
                  </div>
                </button>
              </div>
            </div>
          </div>
        </nav>

        {/* Mobile Drawer */}
        <div
          className={`lg:hidden fixed inset-0 z-40 ${
            isMenuOpen ? "" : "pointer-events-none"
          }`}
        >
          <div
            className={`absolute inset-0 bg-black/30 transition-opacity ${
              isMenuOpen ? "opacity-100" : "opacity-0"
            }`}
            onClick={() => setIsMenuOpen(false)}
          />

          <div
            className={`absolute right-0 top-0 h-full w-[85%] max-w-sm bg-white shadow-xl transition-transform duration-300 ${
              isMenuOpen ? "translate-x-0" : "translate-x-full"
            }`}
          >
            <div className="pt-20 px-6 pb-6 h-full flex flex-col">
              <ul className="flex flex-col gap-2">
                <li>
                  <NavLink to="/" end className={mobileNavLinkClass}>
                    Home
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/vehicles" className={mobileNavLinkClass}>
                    Vehicles
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/bookings" className={mobileNavLinkClass}>
                    My Bookings
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/about" className={mobileNavLinkClass}>
                    About
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/contact" className={mobileNavLinkClass}>
                    Contact
                  </NavLink>
                </li>
              </ul>

              <div className="mt-8 border-t border-slate-200 pt-6">
                {!isLoggedIn ? (
                  <div className="flex flex-col gap-3">
                    <NavLink
                      to="/register"
                      className="rounded-xl bg-[#FF6D3A] px-5 py-3 text-center text-sm font-semibold text-white hover:bg-[#ff5a20] transition"
                    >
                      Book Now
                    </NavLink>
                    <NavLink
                      to="/login"
                      className="rounded-xl border border-[#1E3A5F] px-5 py-3 text-center text-sm font-semibold text-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white transition"
                    >
                      Log In
                    </NavLink>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center gap-3">
                      {effectiveUser?.image ? (
                        <img
                          src={effectiveUser.image}
                          alt="Profile"
                          className="h-11 w-11 rounded-full object-cover border border-slate-200"
                        />
                      ) : (
                        <div className="h-11 w-11 rounded-full bg-[#1E3A5F] text-white grid place-items-center font-bold">
                          {initials}
                        </div>
                      )}

                      <div>
                        <p className="font-semibold text-[#1E3A5F]">
                          {fullName || "Customer"}
                        </p>
                        <p className="text-sm text-slate-500">
                          {user?.role || "customer"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-2">
                      <NavLink
                        to="/profile"
                        className="w-full rounded-xl bg-white border border-slate-200 py-2 text-center font-semibold text-[#1E3A5F]"
                      >
                        My Profile
                      </NavLink>

                      <button
                        type="button"
                        className="w-full rounded-xl bg-rose-50 border border-rose-200 py-2 text-center font-semibold text-rose-600"
                        onClick={handleLogout}
                      >
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                className="mt-auto w-full rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close Menu
              </button>
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default Header;
