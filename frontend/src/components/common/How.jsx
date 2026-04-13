import React from "react";

const How = () => {
  return (
    <section className="wd-page-section bg-[var(--wd-surface-muted)]">
      <div className="wd-page-container flex flex-col gap-10">
        <div className="flex flex-col items-center gap-2 text-center">
          <span className="wd-kicker">Simple Process</span>
          <h2 className="wd-section-title">How It Works</h2>
          <p className="wd-section-copy">
            Get your perfect vehicle in just 3 easy steps
          </p>
        </div>

        <div className="flex flex-col items-center justify-center gap-4 lg:flex-row">
          <StepCard
            number="1"
            numberClass="bg-[var(--wd-primary)]"
            title="Search"
            text="Browse our wide selection of verified vehicles"
          />

          <div className="hidden h-px w-16 border-t-2 border-dashed border-[var(--wd-border)] lg:block" />

          <StepCard
            number="2"
            numberClass="bg-[var(--wd-accent)]"
            title="Book"
            text="Select dates and complete secure payment"
          />

          <div className="hidden h-px w-16 border-t-2 border-dashed border-[var(--wd-border)] lg:block" />

          <StepCard
            number="3"
            numberClass="bg-sky-500"
            title="Drive"
            text="Pick up your vehicle and enjoy the journey"
          />
        </div>
      </div>
    </section>
  );
};

const StepCard = ({ number, numberClass, title, text }) => (
  <div className="wd-card flex w-full max-w-sm flex-col items-center gap-3 px-8 py-6 text-center">
    <span
      className={`flex h-16 w-16 items-center justify-center rounded-full text-xl font-bold text-white ${numberClass}`}
    >
      {number}
    </span>
    <span className="text-xl font-bold text-[var(--wd-primary)]">{title}</span>
    <p className="text-sm leading-6 text-[var(--wd-text-muted)]">{text}</p>
  </div>
);

export default How;
