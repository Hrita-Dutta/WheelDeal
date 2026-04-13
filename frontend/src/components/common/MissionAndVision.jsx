import React from "react";
import { FaBullseye, FaEye } from "react-icons/fa";

const MissionAndVision = () => {
  return (
    <section className="wd-page-section bg-[var(--wd-surface-muted)]">
      <div className="wd-page-container">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <span className="wd-kicker">Direction</span>
          <h2 className="wd-section-title mt-3">Mission and Vision</h2>
          <p className="wd-section-copy mt-4">
            The project is built around practical trust, simple access, and a
            better rental experience for both owners and customers.
          </p>
        </div>

        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-2">
          <div className="wd-card-lg p-8">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--wd-accent-soft)]">
              <FaBullseye className="text-2xl text-[#FF6D3A]" />
            </div>
            <h3 className="mb-4 text-2xl font-bold text-[var(--wd-primary)]">My Mission</h3>
            <p className="wd-section-copy">
              The goal of this project is to create a simple and safe way for
              people in Nepal to rent vehicles. I wanted to build something that
              helps vehicle owners share their vehicles and lets users explore
              the country more easily—all while keeping it affordable and
              reliable.
            </p>
          </div>

          <div className="wd-card-lg p-8">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--wd-primary-soft)]">
              <FaEye className="text-2xl text-[#1E3A5F]" />
            </div>
            <h3 className="mb-4 text-2xl font-bold text-[var(--wd-primary)]">My Vision</h3>
            <p className="wd-section-copy">
              As a student project, I hope WheelDeal can grow into a helpful
              platform for people in Nepal to rent vehicles easily and safely.
              My aim is to build something trustworthy and simple, so every
              journey can be enjoyable and stress free even if it's just a small
              step toward something bigger.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MissionAndVision;
