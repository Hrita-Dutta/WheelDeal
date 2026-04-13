import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaCalendarCheck,
  FaCarSide,
  FaChevronDown,
  FaCreditCard,
  FaHeadset,
  FaShieldAlt,
  FaUserTie,
} from "react-icons/fa";
import Banner from "../components/widgets/Banner";
import { scrollToTop } from "../utils/ScrollToTop";

const faqGroups = [
  {
    key: "general",
    label: "General",
    heading: "General Questions",
    icon: FaCarSide,
    summary: "Platform basics, coverage, and trust.",
    items: [
      {
        question: "What is WheelDeal?",
        answer:
          "WheelDeal is Nepal's leading vehicle rental platform that connects vehicle owners with customers looking to rent cars, bikes, and other vehicles. We provide a safe, verified, and convenient way to rent vehicles across Nepal.",
      },
      {
        question: "How does WheelDeal work?",
        answer:
          "Simply browse our verified vehicles, select your dates, book and pay securely online, then pick up the vehicle from the owner. After your rental period, return the vehicle and leave a review.",
      },
      {
        question: "Is WheelDeal available in my city?",
        answer:
          "We currently operate in major cities across Nepal including Kathmandu, Pokhara, Chitwan, Lalitpur, Bhaktapur, and more. We're constantly expanding to new locations.",
      },
      {
        question: "Are all vehicles verified?",
        answer:
          "Yes. Every vehicle and owner goes through our verification process. We check documents, insurance, and vehicle condition to ensure safety and reliability.",
      },
    ],
  },
  {
    key: "booking",
    label: "Booking",
    heading: "Booking & Rentals",
    icon: FaCalendarCheck,
    summary: "How booking, pickup, and rental rules work.",
    items: [
      {
        question: "How do I book a vehicle?",
        answer:
          "Browse available vehicles, select your preferred vehicle, choose your rental dates, fill in the booking form, and complete secure payment. You'll receive instant confirmation via email and SMS.",
      },
      {
        question: "Can I modify my booking?",
        answer:
          "Yes, you can modify your booking up to 24 hours before pickup. Go to 'My Bookings', select the booking, and click 'Modify'. Some changes may affect pricing.",
      },
      {
        question: "What documents do I need to rent?",
        answer:
          "You need a valid driver's license for self-drive rentals, a national ID or passport, and a contact number. Some owners may require additional documents.",
      },
      {
        question: "Can someone else pick up the vehicle?",
        answer:
          "No, only the person who made the booking can pick up the vehicle. You must present your ID and driver's license at pickup.",
      },
      {
        question: "What's the minimum rental period?",
        answer:
          "The minimum rental period is typically 1 day (24 hours), but some owners may offer hourly rentals. Check the vehicle listing for specific details.",
      },
    ],
  },
  {
    key: "payment",
    label: "Payment",
    heading: "Payment & Pricing",
    icon: FaCreditCard,
    summary: "Payment methods, charges, and deposit details.",
    items: [
      {
        question: "What payment methods do you accept?",
        answer:
          "We accept eSewa, Khalti, credit or debit cards, and cash payment at pickup for select vehicles.",
      },
      {
        question: "When will I be charged?",
        answer:
          "Payment is processed immediately upon booking confirmation. The security deposit is held separately and refunded after vehicle return.",
      },
      {
        question: "Is my payment secure?",
        answer:
          "Absolutely. We use industry-standard SSL encryption and work with certified payment gateways to ensure your financial information is completely secure.",
      },
      {
        question: "What is the security deposit?",
        answer:
          "A refundable security deposit is required for each booking to cover potential damages or violations. The amount varies by vehicle and is clearly shown before booking.",
      },
      {
        question: "When will I get my deposit back?",
        answer:
          "The security deposit is refunded within 3-5 business days after successful vehicle return and inspection by the owner.",
      },
    ],
  },
  {
    key: "cancellation",
    label: "Cancellation",
    heading: "Cancellation & Refunds",
    icon: FaShieldAlt,
    summary: "Refund windows, cancellations, and exceptions.",
    items: [
      {
        question: "Can I cancel my booking?",
        answer:
          "Yes, you can cancel your booking. Cancellation policies vary by timing: free cancellation up to 24 hours before pickup, 50% refund for 12-24 hours before, and no refund for cancellations within 12 hours.",
      },
      {
        question: "How do I cancel my booking?",
        answer:
          "Go to 'My Bookings', select the booking you want to cancel, and click 'Cancel Booking'. Follow the prompts and you'll receive a confirmation email.",
      },
      {
        question: "What if the owner cancels?",
        answer:
          "If an owner cancels your confirmed booking, you'll receive a full refund within 2-3 business days and a voucher for your next booking.",
      },
      {
        question: "Can I get a refund for early return?",
        answer:
          "Partial refunds for early returns are at the owner's discretion. Contact the owner directly or our support team to discuss your situation.",
      },
    ],
  },
  {
    key: "owners",
    label: "Owners",
    heading: "For Vehicle Owners",
    icon: FaUserTie,
    summary: "Listing, earnings, approval, and owner support.",
    items: [
      {
        question: "How do I list my vehicle?",
        answer:
          "Create an owner account, complete identity verification, fill out the vehicle listing form with photos and details, set your pricing, and submit for review. Approval typically takes 24-48 hours.",
      },
      {
        question: "How much can I earn?",
        answer:
          "Earnings vary based on vehicle type, location, and demand. On average, owners earn Rs. 15,000 - Rs. 50,000 per month. You set your own pricing and availability.",
      },
      {
        question: "What fees does WheelDeal charge?",
        answer:
          "We charge a 15% service fee on each completed booking. This covers payment processing, insurance, customer support, and platform maintenance.",
      },
      {
        question: "When do I get paid?",
        answer:
          "Payments are released within 24 hours after successful vehicle return. You can withdraw to your bank account weekly or set up automatic payouts.",
      },
      {
        question: "What if my vehicle gets damaged?",
        answer:
          "All bookings include basic insurance coverage. The security deposit covers minor damages. For major issues, our support team will help mediate and file claims if needed.",
      },
    ],
  },
  {
    key: "support",
    label: "Support",
    heading: "Support & Help",
    icon: FaHeadset,
    summary: "Help channels, issue reporting, and account support.",
    items: [
      {
        question: "How do I contact customer support?",
        answer:
          "You can reach us via email at support@wheeldeal.com, call +977-9800000000 during business hours, or use the contact page on our website.",
      },
      {
        question: "What if I have an issue during my rental?",
        answer:
          "Contact the owner first for quick resolution. If unresolved, contact our support line and we'll help mediate and find a solution.",
      },
      {
        question: "How do I report a problem?",
        answer:
          "Go to 'My Bookings', select the relevant booking, and click 'Report Issue'. Provide details and photos if applicable. Our team will respond as quickly as possible.",
      },
      {
        question: "Can I change my account details?",
        answer:
          "Yes. Go to 'Profile Settings' to update your name, email, phone, address, and password. Some changes may require re-verification.",
      },
    ],
  },
];

const FAQItem = ({ id, question, answer, isOpen, onToggle }) => (
  <div className="overflow-hidden rounded-2xl border border-[var(--wd-border)] bg-[var(--wd-surface)] shadow-sm">
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      aria-controls={id}
      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-[var(--wd-surface-muted)] sm:px-6"
    >
      <span className="text-base font-semibold text-[var(--wd-primary)] sm:text-lg">
        {question}
      </span>
      <span
        className={[
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--wd-border)] bg-[var(--wd-surface-muted)] text-[var(--wd-accent)] transition-transform duration-200",
          isOpen ? "rotate-180" : "",
        ].join(" ")}
      >
        <FaChevronDown size={12} />
      </span>
    </button>

    {isOpen && (
      <div
        id={id}
        className="border-t border-[var(--wd-border)] px-5 py-4 text-sm leading-7 text-[var(--wd-text-muted)] sm:px-6 sm:text-[15px]"
      >
        {answer}
      </div>
    )}
  </div>
);

const FAQ = () => {
  const [openKey, setOpenKey] = useState("general-0");

  const stats = useMemo(
    () => [
      { label: "Categories", value: faqGroups.length },
      {
        label: "Popular Answers",
        value: faqGroups.reduce((sum, group) => sum + group.items.length, 0),
      },
      { label: "Support Routes", value: 3 },
    ],
    [],
  );

  return (
    <div className="min-h-screen bg-[var(--wd-bg)]">
      <Banner
        subTitle="Help Center"
        title="Frequently Asked Questions"
        description="Find clear answers about booking, payments, cancellations, owner listings, and support across WheelDeal."
      />

      <section className="-mt-8 pb-10">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="grid gap-4 md:grid-cols-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[var(--wd-border)] bg-[var(--wd-surface)] px-5 py-4 shadow-sm"
              >
                <p className="text-sm font-medium text-[var(--wd-text-muted)]">
                  {stat.label}
                </p>
                <p className="mt-2 text-2xl font-bold text-[var(--wd-primary)]">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-16">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="self-start lg:sticky lg:top-24">
            <div className="rounded-3xl border border-[var(--wd-border)] bg-[var(--wd-surface)] p-5 shadow-sm">
              <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--wd-accent)]">
                  Browse Topics
                </p>
                <h2 className="mt-2 text-xl font-bold text-[var(--wd-primary)]">
                  Find the right section faster
                </h2>
              </div>

              <div className="space-y-2">
                {faqGroups.map((group) => {
                  const Icon = group.icon;
                  return (
                    <a
                      key={group.key}
                      href={`#${group.key}`}
                      className="flex items-start gap-3 rounded-2xl border border-transparent px-3 py-3 transition hover:border-[var(--wd-border)] hover:bg-[var(--wd-surface-muted)]"
                    >
                      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--wd-primary-soft)] text-[var(--wd-primary)]">
                        <Icon size={16} />
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-[var(--wd-primary)]">
                          {group.heading}
                        </span>
                        <span className="mt-1 block text-xs leading-5 text-[var(--wd-text-muted)]">
                          {group.summary}
                        </span>
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          </aside>

          <div className="space-y-8">
            {faqGroups.map((group) => {
              const Icon = group.icon;

              return (
                <section
                  id={group.key}
                  key={group.key}
                  className="rounded-3xl border border-[var(--wd-border)] bg-[var(--wd-surface)] p-5 shadow-sm sm:p-6"
                >
                  <div className="mb-6 flex flex-col gap-4 border-b border-[var(--wd-border)] pb-5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-4">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--wd-primary-soft)] text-[var(--wd-primary)]">
                        <Icon size={18} />
                      </span>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--wd-accent)]">
                          {group.label}
                        </p>
                        <h3 className="mt-2 text-2xl font-bold text-[var(--wd-primary)]">
                          {group.heading}
                        </h3>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--wd-text-muted)]">
                          {group.summary}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[var(--wd-surface-muted)] px-4 py-3 text-sm text-[var(--wd-text-muted)]">
                      {group.items.length} answers
                    </div>
                  </div>

                  <div className="space-y-3">
                    {group.items.map((faq, index) => {
                      const itemKey = `${group.key}-${index}`;
                      return (
                        <FAQItem
                          key={itemKey}
                          id={itemKey}
                          question={faq.question}
                          answer={faq.answer}
                          isOpen={openKey === itemKey}
                          onToggle={() =>
                            setOpenKey((current) =>
                              current === itemKey ? null : itemKey,
                            )
                          }
                        />
                      );
                    })}
                  </div>
                </section>
              );
            })}

            <section className="rounded-3xl border border-[var(--wd-border)] bg-[linear-gradient(135deg,var(--wd-primary)_0%,var(--wd-primary-strong)_100%)] p-6 text-white shadow-sm sm:p-8">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#FFB08E]">
                    Need More Help?
                  </p>
                  <h2 className="mt-3 text-3xl font-bold">
                    Still have a question about WheelDeal?
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-slate-200 sm:text-base">
                    If the answer is not here, reach out through the contact page
                    and we will help you with bookings, owner listings, account
                    issues, or payment concerns.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Link
                    to="/contact"
                    onClick={scrollToTop}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-[var(--wd-primary)] transition hover:bg-slate-100"
                  >
                    Contact Support
                    <FaArrowRight size={12} />
                  </Link>
                  <a
                    href="mailto:support@wheeldeal.com"
                    className="inline-flex items-center justify-center rounded-2xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/16"
                  >
                    support@wheeldeal.com
                  </a>
                </div>
              </div>
            </section>
          </div>
        </div>
      </section>
    </div>
  );
};

export default FAQ;
