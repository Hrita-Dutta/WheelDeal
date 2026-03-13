import React from "react";

const TestimonialCard = ({ testimonial }) => {
  const firstName = testimonial?.user?.firstName || "User";
  const lastName = testimonial?.user?.lastName || "";
  const fullName = `${firstName} ${lastName}`.trim();

  const initials =
    `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();

  const city = testimonial?.vehicle?.city || "Nepal";
  const vehicleTitle = testimonial?.vehicle?.title || "Vehicle";
  const rating = Number(testimonial?.rating || 0);

  return (
    <div className="rounded-2xl bg-white p-5 w-full lg:w-[31%] shadow-sm border border-slate-100">
      {/* Review text */}
      <p className="p-3 font-light text-slate-600 min-h-[110px] leading-7">
        “{testimonial?.comment || "Great experience with WheelDeal."}”
      </p>

      {/* Footer */}
      <div className="flex justify-between pt-8 items-center gap-4">
        <div className="flex gap-3 items-center">
          <span className="w-11 h-11 flex items-center justify-center text-white rounded-full bg-[#1E3A5F] text-sm font-semibold">
            {initials || "U"}
          </span>

          <div className="flex flex-col">
            <span className="text-sm font-bold text-[#1E3A5F]">{fullName}</span>
            <span className="text-xs text-[#94A3B8]">
              {city} • {vehicleTitle}
            </span>
          </div>
        </div>

        <span className="text-sm font-semibold text-amber-500 whitespace-nowrap">
          {"★".repeat(rating)}
        </span>
      </div>
    </div>
  );
};

export default TestimonialCard;
