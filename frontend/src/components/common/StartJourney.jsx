import React from "react";
import { useNavigate } from "react-router-dom";

const StartJourney = () => {
  const nav = useNavigate();

  return (
    <section className="wd-hero-banner">
      <div className="wd-page-container flex flex-col items-center gap-4 py-14 text-center">
        <h2 className="max-w-3xl text-3xl font-bold tracking-tight text-white lg:text-[40px]">
          Ready to Start Your Journey?
        </h2>
        <p className="max-w-2xl text-base text-slate-300 lg:text-lg">
          Join the growing WheelDeal community and book or list with a more
          consistent, trusted rental experience.
        </p>
        <div className="mt-3 flex w-full flex-col gap-4 sm:w-auto sm:flex-row">
          <button
            type="button"
            onClick={() => nav("/vehicles")}
            className="wd-btn-primary w-full px-8 py-4 text-sm sm:w-auto"
          >
            Browse Vehicles
          </button>
          <button
            type="button"
            onClick={() => nav("/register")}
            className="rounded-xl border border-white/18 bg-white/10 px-8 py-4 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/16"
          >
            List Your Vehicle
          </button>
        </div>
      </div>
    </section>
  );
};

export default StartJourney;
