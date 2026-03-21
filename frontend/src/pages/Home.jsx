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

  return (
    <>
      {/* Hero Section */}
      <section className="flex flex-col lg:flex-row min-h-[calc(100vh-60px)] bg-[#F8FAFC] justify-center">
        <div className="flex flex-col justify-center gap-6 lg:gap-10 px-6 sm:px-10 lg:px-20 py-12 lg:py-20 w-full lg:w-1/2">
          <hr className="w-16 border-t-4 border-[#FF6D3A] rounded-2xl" />

          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold text-[#1E3A5F] leading-tight lg:leading-[1.15] italic">
            Rent Your Perfect <br />
            <span className="text-[#FF6D3A]">Ride</span>
          </h1>

          <p className="text-gray-600 text-base sm:text-lg">
            Discover verified vehicles for every journey.
            <br />
            Book instantly. Drive confidently.
          </p>

          <button
            onClick={() => nav("/vehicles")}
            className="bg-[#FF6D3A] border text-white px-6 py-3 rounded-xl w-fit hover:bg-white hover:text-[#FF6D3A] hover:border-[#FF6D3A] transition duration-300 ease-in-out"
          >
            Browse Vehicles
          </button>
        </div>

        <div className="flex justify-center items-center bg-white rounded-t-[3rem] lg:rounded-l-full lg:rounded-tr-none w-full lg:w-1/2 px-6 py-8">
          <div className="w-full max-w-2xl">
            <img
              src={carImg}
              alt="Hero vehicle"
              className="w-full h-auto object-contain"
            />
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
