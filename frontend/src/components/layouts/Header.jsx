import React, { useState } from "react";
import logo from "../../../public/logo/logo_alt.png";
import { NavLink, useNavigate } from "react-router-dom";
import styles from "./Header.module.css";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../../features/auth/authSlice";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const dispatch = useDispatch();

  const { user, token } = useSelector((state) => state.auth);
  // console.log(token);

  const isLoggedIn = !!token;

  const currentUser = user?.firstName + " " + user?.lastName;

  // console.log("current user: ", currentUser);

  const navigate = useNavigate();

  // profile dropdown state
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const closeMobile = () => setIsMenuOpen(false);

  const initials = currentUser
    ? currentUser
        .split(" ")
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase())
        .join("")
    : "U";

  const handleLogout = () => {
    setIsProfileOpen(false);
    setIsMenuOpen(false);
    dispatch(logout());

    navigate("/login");
  };

  return (
    <>
      <nav className="flex justify-center px-4">
        <div className="w-full lg:container flex justify-between items-center py-2">
          <NavLink to="/">
            <img src={logo} alt="Logo" width={150} />
          </NavLink>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden flex flex-col gap-1.5 z-50"
            onClick={() => setIsMenuOpen((p) => !p)}
            aria-label="Toggle menu"
            type="button"
          >
            <span
              className={`block w-6 h-0.5 bg-[#1E3A5F] transition-transform ${
                isMenuOpen ? "rotate-45 translate-y-2" : ""
              }`}
            />
            <span
              className={`block w-6 h-0.5 bg-[#1E3A5F] transition-opacity ${
                isMenuOpen ? "opacity-0" : ""
              }`}
            />
            <span
              className={`block w-6 h-0.5 bg-[#1E3A5F] transition-transform ${
                isMenuOpen ? "-rotate-45 -translate-y-2" : ""
              }`}
            />
          </button>

          {/* Desktop Menu */}
          <ul className="hidden lg:flex justify-between items-center gap-8">
            <li>
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  isActive ? styles.activeLink : styles.navLink
                }
              >
                Home
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/vehicles"
                className={({ isActive }) =>
                  isActive ? styles.activeLink : styles.navLink
                }
              >
                Vehicles
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/bookings"
                className={({ isActive }) =>
                  isActive ? styles.activeLink : styles.navLink
                }
              >
                My Bookings
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/about"
                className={({ isActive }) =>
                  isActive ? styles.activeLink : styles.navLink
                }
              >
                About
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/contact"
                className={({ isActive }) =>
                  isActive ? styles.activeLink : styles.navLink
                }
              >
                Contact
              </NavLink>
            </li>
          </ul>

          {/* Desktop Right Side */}
          <div className="hidden lg:flex gap-5 items-center">
            {!isLoggedIn ? (
              <>
                <NavLink
                  to="/register"
                  className="border bg-[#FF6D3A] py-2 px-6 rounded-xl text-white font-bold hover:bg-white hover:text-[#FF6D3A] hover:border-[#FF6D3A] transition duration-300 ease-in-out"
                >
                  Book Now
                </NavLink>

                <NavLink
                  to="/login"
                  className="border border-[#1E3A5F] bg-transparent py-2 px-6 rounded-xl text-[#1E3A5F] font-bold hover:bg-[#1E3A5F] hover:text-white transition duration-300 ease-in-out"
                >
                  Log In
                </NavLink>
              </>
            ) : (
              <>
                {/* Overlay */}
                {isProfileOpen && (
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsProfileOpen(false)}
                  />
                )}

                <div className="relative z-50">
                  {/* Trigger */}
                  <button
                    type="button"
                    onClick={() => setIsProfileOpen((open) => !open)}
                    className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 hover:bg-[#F8FAFC] transition"
                  >
                    {/* Avatar */}
                    {currentUser?.image ? (
                      <img
                        src={currentUser.image}
                        alt="Profile"
                        className="h-10 w-10 rounded-full object-cover border border-[#E2E8F0]"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-[#1E3A5F] text-white flex items-center justify-center font-bold text-sm">
                        {initials}
                      </div>
                    )}

                    <div className="text-left leading-tight">
                      <div className="text-sm font-semibold text-[#1E3A5F]">
                        {currentUser || "Customer"}
                      </div>
                      <div className="text-xs text-[#64748B]">
                        {user?.role || "Customer"}
                      </div>
                    </div>

                    <span className="text-[#64748B] text-sm">▾</span>
                  </button>

                  {/* Dropdown */}
                  {isProfileOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#E2E8F0] bg-white shadow-lg overflow-hidden">
                      <div className="px-4 py-3 border-b border-[#E2E8F0]">
                        <p className="text-sm font-semibold text-[#1E3A5F]">
                          Signed in
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {user?.email || "email"}
                        </p>
                      </div>

                      <div className="py-2">
                        <NavLink
                          to="/profile"
                          className="block px-4 py-2 text-sm text-[#1E3A5F] hover:bg-[#F8FAFC]"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          My Profile
                        </NavLink>

                        <NavLink
                          to="/bookings"
                          className="block px-4 py-2 text-sm text-[#1E3A5F] hover:bg-[#F8FAFC]"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          My Bookings
                        </NavLink>

                        <NavLink
                          to="/settings"
                          className="block px-4 py-2 text-sm text-[#1E3A5F] hover:bg-[#F8FAFC]"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          Settings
                        </NavLink>

                        <button
                          type="button"
                          className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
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
        </div>
      </nav>

      <hr className="border-[#ebebeb] w-6xl mx-auto" />

      {/* Mobile Menu */}
      <div
        className={`lg:hidden fixed inset-0 bg-white z-40 transition-transform duration-300 ${
          isMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full pt-20 px-8">
          <ul className="flex flex-col gap-6">
            <li>
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  isActive ? styles.activeLink : styles.navLink
                }
                onClick={closeMobile}
              >
                Home
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/vehicles"
                className={({ isActive }) =>
                  isActive ? styles.activeLink : styles.navLink
                }
                onClick={closeMobile}
              >
                Vehicles
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/bookings"
                className={({ isActive }) =>
                  isActive ? styles.activeLink : styles.navLink
                }
                onClick={closeMobile}
              >
                My Bookings
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/about"
                className={({ isActive }) =>
                  isActive ? styles.activeLink : styles.navLink
                }
                onClick={closeMobile}
              >
                About
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/contact"
                className={({ isActive }) =>
                  isActive ? styles.activeLink : styles.navLink
                }
                onClick={closeMobile}
              >
                Contact
              </NavLink>
            </li>
          </ul>

          {/* Mobile bottom section */}
          <div className="mt-10">
            {!isLoggedIn ? (
              <div className="flex flex-col gap-4">
                <NavLink
                  to="/register"
                  className="border bg-[#FF6D3A] py-3 px-6 rounded-xl text-white font-bold text-center hover:bg-white hover:text-[#FF6D3A] hover:border-[#FF6D3A] transition"
                  onClick={closeMobile}
                >
                  Book Now
                </NavLink>

                <NavLink
                  to="/login"
                  className="border border-[#1E3A5F] bg-transparent py-3 px-6 rounded-xl text-[#1E3A5F] font-bold text-center hover:bg-[#1E3A5F] hover:text-white transition"
                  onClick={closeMobile}
                >
                  Log In
                </NavLink>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <div className="flex items-center gap-3">
                  {currentUser?.image ? (
                    <img
                      src={currentUser.image}
                      alt="Profile"
                      className="h-11 w-11 rounded-full object-cover border border-[#E2E8F0]"
                    />
                  ) : (
                    <div className="h-11 w-11 rounded-full bg-[#1E3A5F] text-white flex items-center justify-center font-bold">
                      {initials}
                    </div>
                  )}

                  <div>
                    <p className="font-semibold text-[#1E3A5F]">
                      {currentUser?.name || "Customer"}
                    </p>
                    <p className="text-sm text-[#64748B]">
                      {currentUser?.role || "Customer"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  <NavLink
                    to="/profile"
                    className="w-full rounded-xl bg-white border border-[#E2E8F0] py-2 text-center font-semibold text-[#1E3A5F]"
                    onClick={closeMobile}
                  >
                    My Profile
                  </NavLink>

                  <NavLink
                    to="/bookings"
                    className="w-full rounded-xl bg-white border border-[#E2E8F0] py-2 text-center font-semibold text-[#1E3A5F]"
                    onClick={closeMobile}
                  >
                    My Bookings
                  </NavLink>

                  <button
                    type="button"
                    className="w-full rounded-xl bg-red-50 border border-red-200 py-2 text-center font-semibold text-red-600"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;
