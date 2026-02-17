import React from "react";

const Story = () => {
  return (
    <section className="py-16 w-full lg:container px-4 mx-auto flex flex-col lg:flex-row gap-8 items-center">
      {/* Image Section */}
      <div className="w-full lg:w-1/2">
        <div className="rounded-xl overflow-hidden shadow-lg">
          <img
            src="https://images.unsplash.com/photo-1503376780353-7e6692767b70"
            alt="Car rental journey"
            className="w-full h-[400px] object-cover"
          />
        </div>
      </div>

      {/* Text Section */}
      <div className="w-full lg:w-1/2 px-4">
        <span className="font-bold text-[#FF6D3A] uppercase tracking-wide">
          My Story
        </span>

        <h2 className="text-3xl font-bold text-[#1E3A5F] mb-6">
          How It All Started
        </h2>

        <p className="text-gray-700 leading-relaxed mb-4 text-lg">
          I started working on WheelDeal in 2025 as part of my final year
          college project. The idea came from noticing how difficult it can be
          to rent vehicles in Nepal both for people who need them and for
          vehicle owners. I wanted to create something simple, reliable, and
          accessible that could help bridge that gap.
        </p>

        <p className="text-gray-700 leading-relaxed text-lg">
          This project allowed me to explore real-world problems and build a
          platform that lets people rent vehicles safely and conveniently. While
          it's still a student project, I hope it can make vehicle rental easier
          and more trustworthy for everyone.
        </p>
      </div>
    </section>
  );
};

export default Story;
