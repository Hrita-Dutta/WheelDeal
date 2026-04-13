import React from "react";
import {
  FaCheckCircle,
  FaSearch,
  FaLightbulb,
  FaHandshake,
} from "react-icons/fa";

const CoreValues = () => {
  return (
    <section className="wd-page-section bg-white">
      <div className="wd-page-container">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <span className="wd-kicker">Foundation</span>
          <h2 className="wd-section-title mt-3">Our Core Values</h2>
          <p className="wd-section-copy mt-4">
            The platform design, workflows, and trust model are shaped by a
            small set of principles that stay consistent across every role.
          </p>
        </div>

        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <div className="wd-card p-6 text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50">
              <FaCheckCircle className="text-3xl text-green-600" />
            </div>
            <h3 className="mb-2 text-xl font-bold text-[var(--wd-primary)]">Trust</h3>
            <p className="text-sm text-[var(--wd-text-muted)]">
              We verify every vehicle and user to ensure safe, reliable
              experiences.
            </p>
          </div>

          <div className="wd-card p-6 text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-blue-50">
              <FaSearch className="text-3xl text-blue-600" />
            </div>
            <h3 className="mb-2 text-xl font-bold text-[var(--wd-primary)]">Transparency</h3>
            <p className="text-sm text-[var(--wd-text-muted)]">
              Clear pricing, honest reviews, and no hidden fees.
            </p>
          </div>

          <div className="wd-card p-6 text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--wd-accent-soft)]">
              <FaLightbulb className="text-3xl text-[#FF6D3A]" />
            </div>
            <h3 className="mb-2 text-xl font-bold text-[var(--wd-primary)]">Innovation</h3>
            <p className="text-sm text-[var(--wd-text-muted)]">
              Continuously improving our platform with new features.
            </p>
          </div>

          <div className="wd-card p-6 text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-amber-50">
              <FaHandshake className="text-3xl text-yellow-600" />
            </div>
            <h3 className="mb-2 text-xl font-bold text-[var(--wd-primary)]">Community</h3>
            <p className="text-sm text-[var(--wd-text-muted)]">
              Building a supportive community of owners and renters.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CoreValues;
