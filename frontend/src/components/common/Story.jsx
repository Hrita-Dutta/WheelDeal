import React from "react";

const Story = () => {
  return (
    <section className="wd-page-section">
      <div className="wd-page-container flex flex-col items-center gap-8 lg:flex-row">
        <div className="w-full lg:w-1/2">
          <div className="wd-card-lg overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1503376780353-7e6692767b70"
            alt="Car rental journey"
            className="w-full h-100 object-cover"
          />
        </div>
        </div>

        <div className="w-full lg:w-1/2 px-2 lg:px-6">
          <span className="wd-kicker">My Story</span>

          <h2 className="wd-section-title mt-3 mb-6">How It All Started</h2>

          <p className="wd-section-copy mb-4 text-base sm:text-lg">
            I started working on WheelDeal in 2025 as part of my final year
            college project. The idea came from noticing how difficult it can be
            to rent vehicles in Nepal both for people who need them and for
            vehicle owners. I wanted to create something simple, reliable, and
            accessible that could help bridge that gap.
          </p>

          <p className="wd-section-copy text-base sm:text-lg">
            This project allowed me to explore real-world problems and build a
            platform that lets people rent vehicles safely and conveniently. While
            it&apos;s still a student project, I hope it can make vehicle rental easier
            and more trustworthy for everyone.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Story;
