import React, { useMemo, useRef } from "react";
import tour from "../../../public/category/tour.jpg";

const CategoryCard = () => {
  const scrollRef = useRef(null);

  const categories = useMemo(
    () => [
      {
        id: 1,
        title: "Tour Vehicles",
        desc: "Perfect for travel & long trips",
        count: 40,
        image: tour,
      },
      {
        id: 2,
        title: "Wedding Vehicles",
        desc: "Luxury for special days",
        count: 18,
        image: tour,
      },
      {
        id: 3,
        title: "Luxury Cars",
        desc: "Premium & executive rides",
        count: 25,
        image: tour,
      },
      {
        id: 4,
        title: "SUV & Jeeps",
        desc: "Adventure & off-road ready",
        count: 32,
        image: tour,
      },
      {
        id: 5,
        title: "Economy Cars",
        desc: "Affordable daily rentals",
        count: 55,
        image: tour,
      },
      {
        id: 6,
        title: "Electric Vehicles",
        desc: "Eco-friendly options",
        count: 12,
        image: tour,
      },
      {
        id: 7,
        title: "Bikes & Scooters",
        desc: "Quick & easy rides",
        count: 28,
        image: tour,
      },
      {
        id: 8,
        title: "With Driver",
        desc: "Chauffeur services available",
        count: 20,
        image: tour,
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

  return (
    <section className="flex justify-center py-15 px-4 bg-white">
      <div className="w-full lg:container">
        {/* Heading */}
        <div className="pb-8 flex flex-col gap-2">
          <span className="text-[#FF6D3A] uppercase font-semibold">
            Explore
          </span>
          <h2 className="text-[#1E3A5F] text-4xl font-bold">
            Browse by Category
          </h2>
          <p className="text-[#64748B]">
            Find the perfect vehicle for every occasion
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

                {/* Overlay */}
                <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent" />

                {/* Count Badge */}
                <span className="absolute top-3 right-3 bg-white/90 text-[#1E3A5F] text-xs font-semibold px-3 py-1 rounded-full shadow">
                  {cat.count} Vehicles
                </span>

                {/* Title */}
                <div className="absolute bottom-4 left-4 text-white">
                  <h3 className="text-xl font-bold">{cat.title}</h3>
                </div>
              </div>

              {/* Bottom Content */}
              <div className="p-4 flex items-center justify-between">
                <p className="text-sm text-slate-500">{cat.desc}</p>

                <button className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#1E3A5F] text-white hover:bg-[#FF6D3A] transition">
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
