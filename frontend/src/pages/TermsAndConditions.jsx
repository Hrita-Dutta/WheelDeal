import React from "react";
import Banner from "../components/widgets/Banner";

const sections = [
  {
    title: "1. Acceptance of Terms",
    content:
      "By accessing or using WheelDeal, you agree to use the platform in accordance with these terms, our platform rules, and applicable laws. If you do not agree, you should not use the service.",
  },
  {
    title: "2. Platform Role",
    content:
      "WheelDeal connects vehicle owners and customers through a digital marketplace. Vehicle availability, pricing, pickup arrangements, and owner-specific conditions may vary by listing.",
  },
  {
    title: "3. Account Responsibility",
    content:
      "Users are responsible for maintaining accurate account information, protecting login credentials, and using the platform only for lawful booking, listing, and communication purposes.",
  },
  {
    title: "4. Booking and Payment",
    content:
      "Bookings are subject to owner approval. Customers must review booking status, payment method, and payment status carefully. Online payments and cash-on-pickup payments follow the workflow shown in the platform.",
  },
  {
    title: "5. Owner Obligations",
    content:
      "Owners are responsible for listing accurate vehicle information, availability, pricing, and pickup details. Vehicles listed on the platform should be roadworthy, lawful to rent, and consistent with the published description.",
  },
  {
    title: "6. Customer Obligations",
    content:
      "Customers must provide accurate booking details, use vehicles lawfully, respect owner conditions, and carry required documents such as a valid license when self-drive rentals apply.",
  },
  {
    title: "7. Cancellations and Approval Decisions",
    content:
      "Pending bookings may be cancelled according to the platform workflow. Owners may accept or reject booking requests. Once payment is initiated or completed, further changes may be restricted based on platform rules.",
  },
  {
    title: "8. Liability and Conduct",
    content:
      "WheelDeal provides the platform experience but does not replace the legal responsibilities of vehicle owners and renters. Users must not misuse the platform, submit false information, or engage in harmful or fraudulent conduct.",
  },
  {
    title: "9. Service Changes",
    content:
      "WheelDeal may update platform features, workflows, or these terms as the service evolves. Continued use of the platform after changes means you accept the updated terms.",
  },
];

const TermsAndConditions = () => {
  return (
    <div className="min-h-screen bg-[var(--wd-bg)]">
      <Banner
        subTitle="LEGAL"
        title="Terms & Conditions"
        description="Please review the platform terms that govern bookings, listings, payments, and use of WheelDeal."
      />

      <section className="wd-page-section !py-10">
        <div className="wd-page-container">
          <div className="wd-card-lg p-8">
            <div className="max-w-3xl">
              <span className="wd-kicker">WheelDeal Policy</span>
              <h1 className="mt-3 text-3xl font-bold text-[var(--wd-primary)]">
                Platform Terms for Owners and Customers
              </h1>
              <p className="mt-4 text-sm leading-7 text-[var(--wd-text-muted)]">
                These terms outline the general rules for using WheelDeal. They
                help set clear expectations for account use, vehicle listings,
                bookings, payments, and communication between platform users.
              </p>
            </div>

            <div className="mt-10 grid gap-4">
              {sections.map((section) => (
                <div
                  key={section.title}
                  className="wd-soft-card px-5 py-4"
                >
                  <h2 className="text-lg font-semibold text-[var(--wd-primary)]">
                    {section.title}
                  </h2>
                  <p className="mt-2 text-sm leading-7 text-[var(--wd-text-muted)]">
                    {section.content}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-10 rounded-2xl border border-slate-200 bg-[var(--wd-primary-soft)] px-5 py-4">
              <p className="text-sm leading-7 text-[var(--wd-text-muted)]">
                If you have questions about these terms, please use the contact
                page to reach the WheelDeal support team.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TermsAndConditions;
