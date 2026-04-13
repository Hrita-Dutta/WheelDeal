import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import carImg from "../../public/car/test.png";

import SearchVehicle from "../components/common/SearchVehicle";
import How from "../components/common/How";
import Testimonials from "../components/common/Testimonials";
import StartJourney from "../components/common/StartJourney";
import CategoryCard from "../components/widgets/CategoryCard";
import FeaturedVehicles from "../components/common/FeaturedVehicles";

const Home = () => {
  const nav = useNavigate();

  const userFromRedux = useSelector((state) => state.auth.user);
  const tokenFromRedux = useSelector((state) => state.auth.token);

  const user =
    userFromRedux || JSON.parse(localStorage.getItem("user") || "null");
  const token = tokenFromRedux || localStorage.getItem("token");

  const isLoggedIn = !!user && !!token;

  const highlights = [
    { label: "Verified Vehicles", value: "Owner-approved listings" },
    { label: "Flexible Rentals", value: "Self-drive or with driver" },
    { label: "Secure Booking", value: "Track status and payments online" },
  ];

  const quickLinks = [
    {
      title: "Airport & city rides",
      description: "Reliable cars and SUVs for everyday travel.",
      to: "/vehicles?vehicleType=car",
    },
    {
      title: "Family trips",
      description: "Spacious vans and SUVs with flexible seating.",
      to: "/vehicles?vehicleType=van",
    },
    {
      title: "Special events",
      description: "Wedding and luxury vehicles for memorable days.",
      to: "/vehicles?category=wedding",
    },
  ];

  return (
    <>
      <section className="bg-[linear-gradient(180deg,#f8fafc_0%,#eef4fb_100%)]">
        <div className="mx-auto container px-4 py-8 sm:py-10 lg:py-14">
          <div className="grid min-h-[calc(100vh-140px)] items-center gap-8 lg:grid-cols-[1fr_1fr]">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#1E3A5F]/10 bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#1E3A5F] shadow-sm">
                WheelDeal Marketplace
              </div>

              <div className="space-y-5">
                <h1 className="max-w-3xl text-4xl font-bold leading-tight text-[#1E3A5F] sm:text-5xl lg:text-6xl">
                  Rent your perfect ride with a simple and trusted booking
                  flow.
                </h1>

                <p className="max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
                  Browse verified vehicles, compare rental options, and book
                  confidently for daily travel, events, and road trips.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() => nav("/vehicles")}
                  className="wd-btn-primary px-6 py-3 text-sm shadow-sm"
                >
                  Browse Vehicles
                </button>
                <button
                  onClick={() => nav("/vehicles?category=with_driver")}
                  className="wd-btn-ghost px-6 py-3 text-sm transition"
                >
                  Explore With Driver
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {highlights.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div className="text-sm font-semibold text-[#1E3A5F]">
                      {item.label}
                    </div>
                    <div className="mt-1 text-xs leading-5 text-slate-500">
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="absolute left-8 top-12 h-20 w-20 rounded-full bg-[rgba(30,58,95,0.08)] blur-2xl" />
              <div className="absolute right-10 bottom-10 h-24 w-24 rounded-full bg-[rgba(255,109,58,0.14)] blur-2xl" />

              <div className="relative rounded-[2rem] bg-white p-6 shadow-[0_20px_70px_rgba(30,58,95,0.08)] ring-1 ring-slate-200 sm:p-8">
                <img
                  src={carImg}
                  alt="Hero vehicle"
                  className="mx-auto h-auto w-full max-w-2xl object-contain"
                />
              </div>
            </div>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {quickLinks.map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => nav(item.to)}
                className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#1E3A5F]/20 hover:shadow-md"
              >
                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FF6D3A]">
                  Explore
                </div>
                <div className="mt-2 text-sm font-semibold text-[#1E3A5F]">
                  {item.title}
                </div>
                <div className="mt-2 text-xs leading-5 text-slate-500">
                  {item.description}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <SearchVehicle />
      <CategoryCard />
      <How />
      <FeaturedVehicles />
      <Testimonials />

      {!isLoggedIn && <StartJourney />}
    </>
  );
};

export default Home;
