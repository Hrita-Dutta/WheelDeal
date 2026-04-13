import React, { useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import tour from "../../../public/category/tour.jpg";
import wedding from "../../../public/category/wedding.jpg";
import luxury from "../../../public/category/luxury.jpg";
import economy from "../../../public/category/economy.jpg";
import electric from "../../../public/category/electric.jpg";
import driver from "../../../public/category/withdriver.jpg";

const CategoryCard = () => {
  const scrollRef = useRef(null);
  const nav = useNavigate();

  const categories = useMemo(
    () => [
      {
        id: 1,
        title: "Tour Vehicles",
        desc: "Perfect for travel and long-distance trips",
        category: "tour",
        image: tour,
      },
      {
        id: 2,
        title: "Wedding Vehicles",
        desc: "Premium vehicles for special ceremonies",
        category: "wedding",
        image: wedding,
      },
      {
        id: 3,
        title: "Luxury Vehicles",
        desc: "Executive and premium rides",
        category: "luxury",
        image: luxury,
      },
      {
        id: 4,
        title: "Economy Vehicles",
        desc: "Affordable vehicles for daily use",
        category: "economy",
        image: economy,
      },
      {
        id: 5,
        title: "Electric Vehicles",
        desc: "Eco-friendly modern transport",
        category: "electric",
        image: electric,
      },
      {
        id: 6,
        title: "With Driver",
        desc: "Vehicles available with chauffeur service",
        category: "with_driver",
        image: driver,
      },
    ],
    [],
  );

  const scroll = (direction) => {
    if (!scrollRef.current) return;
    const amount = 320;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  };

  const handleExplore = (category) => {
    nav(`/vehicles?category=${category}`);
  };

  return (
    <section className="flex justify-center py-15 px-4 bg-white">
      <div className="w-full lg:container">
        {/* Heading */}
        <div className="pb-8 flex flex-col gap-2">
          <span className="text-[#FF6D3A] uppercase font-semibold">
            Rental Categories
          </span>
          <h2 className="text-[#1E3A5F] text-4xl font-bold">
            Browse by Rental Purpose
          </h2>
          <p className="text-[#64748B]">
            Explore vehicle categories based on trip type, occasion, and use
            case.
          </p>
        </div>

        {/* Slider Controls */}
        <div className="flex justify-end gap-3 mb-4">
          <button
            onClick={() => scroll("left")}
            className="h-10 w-10 rounded-full border border-slate-200 bg-white hover:bg-slate-100 transition"
          >
            ‹
          </button>
          <button
            onClick={() => scroll("right")}
            className="h-10 w-10 rounded-full border border-slate-200 bg-white hover:bg-slate-100 transition"
          >
            ›
          </button>
        </div>

        {/* Categories Slider */}
        <div
          ref={scrollRef}
          className="flex gap-6 overflow-x-auto scroll-smooth"
          style={{ scrollbarWidth: "none" }}
        >
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="group relative w-65 shrink-0 rounded-2xl overflow-hidden border border-slate-200 bg-white hover:shadow-xl transition duration-300"
            >
              {/* Image */}
              <div className="relative h-44 overflow-hidden">
                <img
                  src={cat.image}
                  alt={cat.title}
                  className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
                />

                <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent" />

                <div className="absolute bottom-4 left-4 text-white">
                  <h3 className="text-xl font-bold">{cat.title}</h3>
                </div>
              </div>

              {/* Bottom Content */}
              <div className="p-4 flex items-center justify-between gap-3">
                <p className="text-sm text-slate-500">{cat.desc}</p>

                <button
                  onClick={() => handleExplore(cat.category)}
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#1E3A5F] text-white hover:bg-[#FF6D3A] transition"
                >
                  Explore
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoryCard;
