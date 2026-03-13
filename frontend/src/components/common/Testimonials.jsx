import React, { useEffect, useState } from "react";
import axios from "axios";
import TestimonialCard from "../widgets/TestimonialCard";

const API_BASE = "http://localhost:8080/api";

const Testimonials = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        const res = await axios.get(`${API_BASE}/reviews/testimonials`);
        setTestimonials((res.data.testimonials || []).slice(0, 3));
      } catch (err) {
        setTestimonials([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTestimonials();
  }, []);

  return (
    <section className="bg-[#F8FAFC] flex flex-col items-center py-8 px-4">
      <div className="w-full lg:container">
        {/* Top Section */}
        <div className="text-center py-5">
          <span className="text-sm font-bold uppercase text-[#FF6D3A]">
            Testimonials
          </span>
          <h2 className="text-4xl font-bold text-[#1E3A5F] pb-8">
            What Customers Say
          </h2>
        </div>

        {/* Card Section */}
        {loading ? (
          <div className="flex flex-col lg:flex-row justify-between gap-6">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="rounded-2xl bg-white p-5 w-full lg:w-[31%] animate-pulse"
              >
                <div className="h-20 bg-slate-200 rounded-lg"></div>
                <div className="flex justify-between pt-8 items-center">
                  <div className="flex gap-3 items-center">
                    <div className="w-11 h-11 rounded-full bg-slate-200"></div>
                    <div className="flex flex-col gap-2">
                      <div className="h-3 w-28 bg-slate-200 rounded"></div>
                      <div className="h-3 w-20 bg-slate-200 rounded"></div>
                    </div>
                  </div>
                  <div className="h-4 w-16 bg-slate-200 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : testimonials.length > 0 ? (
          <div className="flex flex-col lg:flex-row justify-between gap-6">
            {testimonials.map((testimonial) => (
              <TestimonialCard key={testimonial.id} testimonial={testimonial} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-white p-8 text-center text-slate-500">
            No testimonials available yet.
          </div>
        )}
      </div>
    </section>
  );
};

export default Testimonials;
