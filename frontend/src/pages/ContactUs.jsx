import React, { useState } from "react";
import Banner from "../components/widgets/Banner";
import FollowUs from "../components/common/FollowUs";
import { FiPhoneCall, FiMail, FiMapPin } from "react-icons/fi";

const ContactUs = () => {
  const subTitle = "GET IN TOUCH";
  const title = "We'd Love to Hear From You";
  const descirption =
    "Have questions? We're here to help! Reach out to us anytime.";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form submitted:", formData);
    // Add your form submission logic here
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Banner Section */}
      <Banner title={title} subTitle={subTitle} description={descirption} />

      {/* Main Content */}
      <section className="py-10 flex justify-center px-4">
        <div className="w-full lg:container px-6">
          <div className="">
            {/* Contact Information Cards */}
            <div className="lg:col-span-1 flex flex-col lg:flex-row justify-between items-baseline py-6 gap-6">
              {/* Phone Card */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-shadow w-full lg:w-[25%]">
                <div className="flex gap-5 items-center">
                  <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center mb-4">
                    <FiPhoneCall className="text-2xl text-[#FF6D3A]" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[#64748B]">Call Us</span>
                    <a
                      href="tel:+9779800000000"
                      className="text-[#1E3A5F] font-semibold hover:text-[#305c96] "
                    >
                      +977-9800000000
                    </a>
                  </div>
                </div>
                <p className="text-[#64748B] mb-3">
                  Available 24/7 for support
                </p>
              </div>

              {/* Email Card */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-shadow w-full lg:w-[30%]">
                <div className="flex gap-5 items-center">
                  <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                    <FiMail className="text-2xl text-[#1E3A5F]" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[#64748B]">Email Us</span>
                    <a
                      href="mailto:support@wheeldeal.com"
                      className="text-[#1E3A5F] font-semibold hover:text-[#305c96] "
                    >
                      support@wheeldeal.com
                    </a>
                  </div>
                </div>
                <p className="text-[#64748B] mb-3">
                  We'll respond within 24hrs
                </p>
              </div>

              {/* Office Card */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-shadow w-full lg:w-[30%]">
                <div className="flex gap-5 items-center">
                  <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mb-4">
                    <FiMapPin className="text-2xl text-green-700" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[#64748B]">Visit Us</span>
                    <p className="text-[#1E3A5F] font-semibold hover:text-[#305c96] ">
                      Baneshwor, Kathmandu
                    </p>
                  </div>
                </div>
                <p className="text-[#64748B] mb-3">Mon-Sat 9:00 AM - 6:00 PM</p>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200">
                <span className="font-bold  text-[#FF6D3A]">
                  Send us a Message
                </span>
                <h2 className="text-3xl font-bold text-[#1E3A5F] mb-2 ">
                  Get in Touch
                </h2>
                <p className="text-[#64748B] mb-8">
                  Fill out the form below and we'll get back to you as soon as
                  possible.{" "}
                </p>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Name and Email Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label
                        htmlFor="name"
                        className="block text-sm font-semibold text-[#1E3A5F] mb-2"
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
                        className="w-full px-4 py-3 bg-[#E2E8F0] border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all"
                        placeholder="Enter your name"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="email"
                        className="block text-sm font-semibold text-[#1E3A5F] mb-2"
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
                        className="w-full px-4 py-3 bg-[#E2E8F0] border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all"
                        placeholder="your@email.com"
                      />
                    </div>
                  </div>

                  {/* Phone and Subject Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label
                        htmlFor="phone"
                        className="block text-sm font-semibold text-[#1E3A5F] mb-2"
                      >
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full px-4 py-3 bg-[#E2E8F0] border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all"
                        placeholder="+977-98XXXXXXXX"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="subject"
                        className="block text-sm font-semibold text-[#1E3A5F] mb-2 "
                      >
                        Subject *
                      </label>
                      <select
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 bg-[#E2E8F0] border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all "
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

                  {/* Message */}
                  <div>
                    <label
                      htmlFor="message"
                      className="block text-sm font-semibold text-[#1E3A5F] mb-2"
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
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all resize-none bg-[#E2E8F0]"
                      placeholder="Tell us how we can help you..."
                    ></textarea>
                  </div>

                  {/* Submit Button */}
                  <div>
                    <button
                      type="submit"
                      className="w-full md:w-auto border px-8 py-4 bg-[#FF6D3A] hover:bg-transparent hover:text-[#FF6D3A] border-[#FF6D3A] text-white font-semibold rounded-xl transition duration-300 ease-in-out shadow-lg hover:shadow-xl"
                    >
                      Send Message
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-8 px-4">
        <div className="flex flex-col items-center gap-5">
          <h3 className="font-bold  text-4xl text-[#1E3A5F]">Find Us Here</h3>
          <div className="w-full lg:container border-2 border-[#E2E8F0] rounded-2xl">
            <iframe
              width="100%"
              height="560"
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

      {/* Business Hours */}
      <section className="py-16 bg-[#1E3A5F] px-4">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center text-white">
            <h2 className="text-3xl font-bold mb-8 ">Business Hours</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
              <div className="bg-white rounded-xl p-6 text-[#64748B]">
                <h3 className="font-semibold text-xl mb-4 text-[#FF6D3A]">
                  Customer Support
                </h3>
                <p className="mb-2 text-[#64748B]">
                  Monday - Friday:{" "}
                  <span className="font-bold">9: 00 AM - 6:00 PM</span>
                </p>
                <p className="mb-2">
                  Saturday:{" "}
                  <span className="font-bold">10:00 AM - 4:00 PM</span>
                </p>
                <p>
                  Sunday: <span className="font-bold">Closed</span>
                </p>
              </div>
              <div className="bg-white rounded-xl p-6 text-[#64748B]">
                <h3 className="font-semibold text-xl mb-4 text-[#FF6D3A]">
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

      {/* Social Media */}
      <FollowUs />
    </div>
  );
};

export default ContactUs;
