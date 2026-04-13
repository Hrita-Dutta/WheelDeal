import React, { useState } from "react";
import axios from "axios";
import Banner from "../components/widgets/Banner";
import FollowUs from "../components/common/FollowUs";
import { FiPhoneCall, FiMail, FiMapPin } from "react-icons/fi";
import { showSuccess, showError } from "../utils/toast";

const API_BASE = "http://localhost:8080/api";

const ContactUs = () => {
  const subTitle = "GET IN TOUCH";
  const title = "We'd Love to Hear From You";
  const description =
    "Have questions? We're here to help! Reach out to us anytime.";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [sending, setSending] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSending(true);

      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        subject: formData.subject.trim(),
        message: formData.message.trim(),
      };

      const res = await axios.post(`${API_BASE}/contact`, payload);

      showSuccess(res.data?.message || "Message sent successfully");

      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
    } catch (err) {
      showError(err.response?.data?.message || "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--wd-bg)]">
      <Banner title={title} subTitle={subTitle} description={description} />

      <section className="wd-page-section !py-10">
        <div className="wd-page-container">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="wd-card p-6 transition-shadow hover:shadow-md">
              <div className="flex items-center gap-5">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-100">
                    <FiPhoneCall className="text-2xl text-[#FF6D3A]" />
                  </div>
                <div className="flex flex-col">
                  <span className="text-sm text-[#64748B]">Call Us</span>
                    <a
                      href="tel:+9779800000000"
                      className="text-[#1E3A5F] font-semibold hover:text-[#305c96]"
                    >
                      +977-9800000000
                    </a>
                </div>
              </div>
              <p className="mt-4 text-sm text-[#64748B]">
                Available 24/7 for support.
              </p>
            </div>

            <div className="wd-card p-6 transition-shadow hover:shadow-md">
              <div className="flex items-center gap-5">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100">
                    <FiMail className="text-2xl text-[#1E3A5F]" />
                  </div>
                <div className="flex flex-col">
                  <span className="text-sm text-[#64748B]">Email Us</span>
                    <a
                      href="mailto:support@wheeldeal.com"
                      className="text-[#1E3A5F] font-semibold hover:text-[#305c96]"
                    >
                      support@wheeldeal.com
                    </a>
                </div>
              </div>
              <p className="mt-4 text-sm text-[#64748B]">
                We&apos;ll respond within 24 hours.
              </p>
            </div>

            <div className="wd-card p-6 transition-shadow hover:shadow-md">
              <div className="flex items-center gap-5">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
                    <FiMapPin className="text-2xl text-green-700" />
                  </div>
                <div className="flex flex-col">
                  <span className="text-sm text-[#64748B]">Visit Us</span>
                    <p className="text-[#1E3A5F] font-semibold hover:text-[#305c96]">
                      Baneshwor, Kathmandu
                    </p>
                </div>
              </div>
              <p className="mt-4 text-sm text-[#64748B]">Mon-Sat 9:00 AM - 6:00 PM</p>
            </div>
          </div>
          
          <div className="wd-card-lg mt-8 p-8">
            <span className="wd-kicker">Send us a Message</span>
            <h2 className="mb-2 mt-3 text-3xl font-bold text-[var(--wd-primary)]">Get in Touch</h2>
            <p className="mb-8 text-[var(--wd-text-muted)]">
              Fill out the form below and we&apos;ll get back to you as soon as
              possible.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="name"
                    className="wd-label"
                  >
                    Full Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="wd-input px-4 py-3"
                    placeholder="Enter your name"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="wd-label"
                  >
                    Email Address *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="wd-input px-4 py-3"
                    placeholder="your@email.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="phone"
                    className="wd-label"
                  >
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="wd-input px-4 py-3"
                    placeholder="+977-98XXXXXXXX"
                  />
                </div>

                <div>
                  <label
                    htmlFor="subject"
                    className="wd-label"
                  >
                    Subject *
                  </label>
                  <select
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className="wd-select px-4 py-3"
                  >
                    <option value="">Select a subject</option>
                    <option value="general">General Inquiry</option>
                    <option value="booking">Booking Issue</option>
                    <option value="payment">Payment Problem</option>
                    <option value="vehicle">Vehicle Listing</option>
                    <option value="technical">Technical Support</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="wd-label"
                >
                  Your Message *
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows="6"
                  className="wd-textarea w-full resize-none px-4 py-3"
                  placeholder="Tell us how we can help you..."
                />
              </div>

              <div>
                <button
                  type="submit"
                  disabled={sending}
                  className="wd-btn-primary w-full px-8 py-4 text-sm disabled:opacity-60 md:w-auto"
                >
                  {sending ? "Sending..." : "Send Message"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <section className="px-4 py-8">
        <div className="wd-page-container flex flex-col items-center gap-5">
          <h3 className="text-4xl font-bold text-[var(--wd-primary)]">Find Us Here</h3>
          <div className="wd-card-lg w-full overflow-hidden">
            <iframe
              width="100%"
              height="400"
              id="gmap_canvas"
              src="https://maps.google.com/maps?q=islington+college&t=&z=13&ie=UTF8&iwloc=&output=embed"
              frameBorder="0"
              scrolling="no"
              marginHeight="0"
              marginWidth="0"
              className="rounded-2xl"
              title="WheelDeal Location"
            ></iframe>
          </div>
        </div>
      </section>

      <section className="wd-hero-banner px-4 py-14">
        <div className="wd-page-container">
          <div className="max-w-3xl mx-auto text-center text-white">
            <h2 className="mb-8 text-3xl font-bold">Business Hours</h2>
            <div className="grid grid-cols-1 gap-6 text-left md:grid-cols-2">
              <div className="rounded-2xl bg-white/96 p-6 text-[var(--wd-text-muted)] shadow-sm">
                <h3 className="mb-4 text-xl font-semibold text-[var(--wd-accent)]">
                  Customer Support
                </h3>
                <p className="mb-2">
                  Monday - Friday:{" "}
                  <span className="font-bold">9:00 AM - 6:00 PM</span>
                </p>
                <p className="mb-2">
                  Saturday:{" "}
                  <span className="font-bold">10:00 AM - 4:00 PM</span>
                </p>
                <p>
                  Sunday: <span className="font-bold">Closed</span>
                </p>
              </div>
              <div className="rounded-2xl bg-white/96 p-6 text-[var(--wd-text-muted)] shadow-sm">
                <h3 className="mb-4 text-xl font-semibold text-[var(--wd-accent)]">
                  Vehicle Pickup/Return
                </h3>
                <p className="mb-2">
                  Monday - Saturday:{" "}
                  <span className="font-bold">8:00 AM - 8:00 PM</span>
                </p>
                <p className="mb-2">
                  Sunday: <span className="font-bold">9:00 AM - 5:00 PM</span>
                </p>
                <p className="text-sm mt-3">*Hours may vary by owner</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FollowUs />
    </div>
  );
};

export default ContactUs;
