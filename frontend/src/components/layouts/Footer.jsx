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

const socialLinks = [
  { label: "Facebook", href: "#", icon: FaFacebookF },
  { label: "WhatsApp", href: "#", icon: FaWhatsapp },
  { label: "Instagram", href: "#", icon: FaInstagram },
  { label: "LinkedIn", href: "#", icon: FaLinkedinIn },
];

const Footer = () => {
  return (
    <footer className="mt-8 border-t border-[var(--wd-border)] bg-[var(--wd-surface)]/96 backdrop-blur flex justify-center px-4 py-1 shadow-[0_-10px_30px_rgba(15,23,42,0.03)]">
      <div className="w-full lg:container">
        <div className="flex flex-col justify-between gap-8 py-10 lg:flex-row lg:gap-0">
          <div className="flex w-full flex-col gap-3 lg:w-[23%]">
            <img src={logo} alt="WheelDeal" width={200} />
            <p className="text-[var(--wd-text-muted)]">
              Your trusted vehicle rental platform. Rent cars, bikes, and more
              with ease through a safe, verified, and affordable marketplace.
            </p>
            <div className="mt-3 flex items-center gap-4">
              {socialLinks.map((item) => {
                const Icon = item.icon;

                return (
                  <a
                    key={item.label}
                    href={item.href}
                    aria-label={item.label}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--wd-surface-muted)] text-[var(--wd-primary)] transition hover:bg-[var(--wd-primary)] hover:text-white"
                  >
                    <Icon size={16} />
                  </a>
                );
              })}
            </div>
          </div>

          <div className="text-[var(--wd-text-muted)]">
            <ul className="flex flex-col gap-2">
              <li className="font-bold text-[var(--wd-primary)]">Quick Links</li>
              <li className="hover:underline">
                <NavLink to="/" onClick={scrollToTop}>
                  Home
                </NavLink>
              </li>
              <li className="hover:underline">
                <NavLink to="/vehicles" onClick={scrollToTop}>
                  Vehicles
                </NavLink>
              </li>
              <li className="hover:underline">
                <NavLink to="/about" onClick={scrollToTop}>
                  About Us
                </NavLink>
              </li>
            </ul>
          </div>

          <div className="text-[var(--wd-text-muted)]">
            <ul className="flex flex-col gap-2">
              <li className="font-bold text-[var(--wd-primary)]">Resources</li>
              <li className="hover:underline">
                <NavLink to="/vehicles" onClick={scrollToTop}>
                  Browse Vehicles
                </NavLink>
              </li>
              <li className="hover:underline">
                <NavLink to="/bookings" onClick={scrollToTop}>
                  My Bookings
                </NavLink>
              </li>
            </ul>
          </div>

          <div className="text-[var(--wd-text-muted)]">
            <ul className="flex flex-col gap-2">
              <li className="font-bold text-[var(--wd-primary)]">Support</li>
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
                <NavLink to="/terms" onClick={scrollToTop}>
                  Terms & Conditions
                </NavLink>
              </li>
            </ul>
          </div>
        </div>
        <hr className="border-[var(--wd-border)]" />
        <div className="py-5 text-center text-[var(--wd-text-muted)]">
          <p>&copy;2026 WheelDeal. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
