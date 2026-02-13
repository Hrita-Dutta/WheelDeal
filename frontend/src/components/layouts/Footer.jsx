import React from "react";
import logo from "../../../public/logo/logo_alt.png";
import { NavLink } from "react-router-dom";
import { scrollToTop } from "../../utils/ScrollToTop";
import {
  FaFacebookF,
  FaWhatsapp,
  FaInstagram,
  FaLinkedinIn,
} from "react-icons/fa";

const Footer = () => {
  return (
    <>
      <footer className="flex justify-center py-1 px-4">
        <div className="w-full lg:container">
          <div className="flex flex-col lg:flex-row justify-between py-10 gap-8 lg:gap-0">
            <div className="w-full lg:w-[23%] flex flex-col gap-3">
              <img src={logo} alt="" width={200} />
              <p>
                Your trusted vehicle rental platform Rent cars, bikes, and more
                with ease. Safe, verified, and affordable.
              </p>
              <div className="flex items-center gap-4 mt-3">
                <a
                  href="#"
                  className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-100 text-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white transition"
                >
                  <FaFacebookF size={16} />
                </a>

                <a
                  href="#"
                  className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-100 text-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white transition"
                >
                  <FaWhatsapp size={16} />
                </a>

                <a
                  href="#"
                  className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-100 text-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white transition"
                >
                  <FaInstagram size={16} />
                </a>

                <a
                  href="#"
                  className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-100 text-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white transition"
                >
                  <FaLinkedinIn size={16} />
                </a>
              </div>
            </div>
            <div className="text-[#64748B]">
              <ul className="flex flex-col gap-2">
                <li className="font-bold  text-[#1E3A5F]">Quick Links</li>
                <li className="hover:underline">
                  <NavLink to="/" onClick={scrollToTop}>
                    Home
                  </NavLink>
                </li>
                <li className="hover:underline">
                  <NavLink onClick={scrollToTop}>Vehicles</NavLink>
                </li>
                <li className="hover:underline">
                  <NavLink to="/about" onClick={scrollToTop}>
                    About Us
                  </NavLink>
                </li>
              </ul>
            </div>
            {/* For Customers or Owners according to account type */}
            <div className="text-[#64748B]">
              <ul className="flex flex-col gap-2">
                <li className="font-bold  text-[#1E3A5F]">For Customer</li>
                <li className="hover:underline">
                  <NavLink>Browse Vehicles</NavLink>
                </li>
                <li className="hover:underline">
                  <NavLink>My Bookings</NavLink>
                </li>
                <li className="hover:underline">
                  <NavLink>Favourites</NavLink>
                </li>
                <li>
                  <NavLink>How to Book</NavLink>
                </li>
              </ul>
            </div>
            <div className="text-[#64748B]">
              <ul className="flex flex-col gap-2">
                <li className="font-bold  text-[#1E3A5F]">Support</li>
                <li className="hover:underline">
                  <NavLink to="/faq" onClick={scrollToTop}>
                    FAQ
                  </NavLink>
                </li>
                <li className="hover:underline">
                  <NavLink to="/contact" onClick={scrollToTop}>
                    Contact Us
                  </NavLink>
                </li>
                <li className="hover:underline">
                  <NavLink>Terms</NavLink>
                </li>
              </ul>
            </div>
          </div>
          <hr className="border-[#bababa]" />
          <div className="text-center py-5 text-[#64748B]">
            <p>&copy;2026 WheelDeal. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;
