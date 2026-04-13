import React from "react";

const Banner = ({ subTitle, title, description }) => {
  return (
    <section className="wd-hero-banner flex justify-center">
      <div className="wd-page-container w-full py-20 lg:py-24">
        <div className="max-w-3xl">
          {subTitle ? <span className="wd-kicker text-orange-300">{subTitle}</span> : null}
          <h1 className="mt-3 text-4xl font-bold tracking-tight lg:text-5xl">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-200 sm:text-base">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
};

export default Banner;
