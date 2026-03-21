import React from "react";
import { useSelector } from "react-redux";

import Banner from "../components/widgets/Banner";
import Story from "../components/common/Story";
import MissionAndVision from "../components/common/MissionAndVision";
import CoreValues from "../components/common/CoreValues";
import How from "../components/common/How";
import Team from "../components/common/Team";
import StartJourney from "../components/common/StartJourney";

const AboutUs = () => {
  const subTitle = "About WheelDeal";
  const title = "Your Trusted Vehicle Rental Partner in Nepal";
  const description =
    "Connecting travelers with verified vehicle owners since 2020. Making every journey safe, reliable, and memorable.";

  // Auth check
  const userFromRedux = useSelector((state) => state.auth.user);
  const tokenFromRedux = useSelector((state) => state.auth.token);

  const user =
    userFromRedux || JSON.parse(localStorage.getItem("user") || "null");
  const token = tokenFromRedux || localStorage.getItem("token");

  const isLoggedIn = !!user && !!token;

  return (
    <div>
      {/* Banner Section */}
      <Banner subTitle={subTitle} title={title} description={description} />

      {/* My Story */}
      <Story />

      {/* Mission & Vision */}
      <MissionAndVision />

      {/* Core Values */}
      <CoreValues />

      {/* How It Works */}
      <How />

      {/* Team Section */}
      <Team />

      {/* Call to Action (only if NOT logged in) */}
      {!isLoggedIn && <StartJourney />}
    </div>
  );
};

export default AboutUs;
