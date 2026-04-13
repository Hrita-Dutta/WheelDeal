import React from "react";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaWhatsapp,
} from "react-icons/fa";

const socialLinks = [
  {
    name: "Facebook",
    href: "#",
    icon: FaFacebookF,
  },
  {
    name: "Instagram",
    href: "#",
    icon: FaInstagram,
  },
  {
    name: "LinkedIn",
    href: "#",
    icon: FaLinkedinIn,
  },
  {
    name: "WhatsApp",
    href: "#",
    icon: FaWhatsapp,
  },
];

const FollowUs = () => {
  return (
    <section className="px-4 py-10">
      <div className="mx-auto w-full lg:w-295">
        <div className="rounded-2xl border border-slate-200 bg-[linear-gradient(180deg,#ffffff_0%,#f8fbff_100%)] p-6 shadow-sm">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FF6D3A]">
            Stay Connected
              </span>
              <h3 className="mt-2 text-2xl font-bold text-[#1E3A5F]">
                Follow WheelDeal
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Stay updated with new listings, rental tips, service updates,
                and platform news.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              {socialLinks.map((item) => {
                const Icon = item.icon;

                return (
                  <a
                    key={item.name}
                    href={item.href}
                    aria-label={item.name}
                    className="inline-flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#1E3A5F] transition hover:border-[#1E3A5F]/20 hover:bg-slate-50"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--wd-primary-soft)] text-[#1E3A5F]">
                      <Icon size={16} />
                    </span>
                    <span>{item.name}</span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FollowUs;
