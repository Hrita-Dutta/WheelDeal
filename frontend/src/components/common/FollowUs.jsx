import React from "react";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaWhatsapp,
} from "react-icons/fa";

const FollowUs = () => {
  return (
    <section className="flex justify-center py-10 px-4">
      <div className="w-full lg:w-295 rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
        <div className="flex flex-col gap-1 mb-5">
          <span className="text-sm font-semibold uppercase tracking-wide text-[#FF6D3A]">
            Stay Connected
          </span>
          <h3 className="text-3xl font-bold text-[#1E3A5F]">Follow Us</h3>
          <p className="text-sm text-slate-500">
            Follow WheelDeal for new vehicles, offers, and updates.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href="#"
            aria-label="Facebook"
            className="group w-12 h-12 rounded-xl border border-slate-200 bg-[#F8FAFC] flex items-center justify-center text-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white transition"
          >
            <FaFacebookF size={18} />
          </a>

          <a
            href="#"
            aria-label="Instagram"
            className="group w-12 h-12 rounded-xl border border-slate-200 bg-[#F8FAFC] flex items-center justify-center text-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white transition"
          >
            <FaInstagram size={18} />
          </a>

          <a
            href="#"
            aria-label="LinkedIn"
            className="group w-12 h-12 rounded-xl border border-slate-200 bg-[#F8FAFC] flex items-center justify-center text-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white transition"
          >
            <FaLinkedinIn size={18} />
          </a>

          <a
            href="#"
            aria-label="WhatsApp"
            className="group w-12 h-12 rounded-xl border border-slate-200 bg-[#F8FAFC] flex items-center justify-center text-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white transition"
          >
            <FaWhatsapp size={18} />
          </a>
        </div>
      </div>
    </section>
  );
};

export default FollowUs;
