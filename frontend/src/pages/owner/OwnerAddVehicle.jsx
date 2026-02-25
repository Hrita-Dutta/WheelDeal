// AddVehicle.jsx  ✅ single-column layout (Photos + all sections one under another)
import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, UploadCloud, X, ArrowLeft, AlertCircle } from "lucide-react";
import * as yup from "yup";

const schema = yup.object({
  title: yup.string().trim().required("Title is required"),
  brand: yup.string().trim().required("Brand is required"),
  model: yup.string().trim().required("Model is required"),
  year: yup
    .string()
    .trim()
    .matches(/^\d{4}$/, "Year must be 4 digits (e.g. 2022)")
    .required("Year is required"),
  vehicleType: yup
    .string()
    .oneOf(["car", "suv", "van", "bike"], "Invalid vehicle type")
    .required("Vehicle type is required"),
  plateNumber: yup.string().trim().required("Plate number is required"),
  dailyRate: yup
    .number()
    .typeError("Daily rate must be a number")
    .positive("Daily rate must be greater than 0")
    .required("Daily rate is required"),
  weeklyRate: yup
    .number()
    .transform((v, o) => (o === "" || o == null ? undefined : v))
    .typeError("Weekly rate must be a number"),
  seats: yup
    .number()
    .transform((v, o) => (o === "" || o == null ? undefined : v))
    .typeError("Seats must be a number")
    .integer("Seats must be an integer")
    .min(1, "Seats must be at least 1")
    .max(60, "Seats looks too high"),
  mileageKm: yup
    .number()
    .transform((v, o) => (o === "" || o == null ? undefined : v))
    .typeError("Mileage must be a number")
    .min(0, "Mileage cannot be negative"),
  fuelType: yup.string().oneOf(["petrol", "diesel", "electric", "hybrid"]),
  transmission: yup.string().oneOf(["manual", "automatic"]),
  driverOption: yup.string().oneOf(["self_drive", "with_driver", "both"]),
  city: yup.string().trim().required("City is required"),
  pickupAddress: yup.string().trim().required("Pickup address is required"),
  description: yup.string().trim().max(1000, "Description too long"),
  availabilityStatus: yup.string().oneOf(["available", "unavailable"]),
});

const AddVehicle = () => {
  const nav = useNavigate();

  const [form, setForm] = useState({
    title: "",
    brand: "",
    model: "",
    year: "",
    vehicleType: "car",
    plateNumber: "",
    color: "",
    seats: "",
    fuelType: "petrol",
    transmission: "manual",
    mileageKm: "",
    dailyRate: "",
    weeklyRate: "",
    driverOption: "self_drive",
    city: "",
    pickupAddress: "",
    description: "",
    availabilityStatus: "available",
  });

  const [images, setImages] = useState([null, null, null, null, null]);
  const [imagePreviews, setImagePreviews] = useState([
    null,
    null,
    null,
    null,
    null,
  ]);

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");

  const fileRefs = useRef([]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));

    // clear field error while typing
    setErrors((p) => {
      if (!p[name]) return p;
      const next = { ...p };
      delete next[name];
      return next;
    });
    setSubmitError("");
  };

  const handlePickImage = (index) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxMB = 5;
    if (file.size > maxMB * 1024 * 1024) {
      setSubmitError(`Image too large. Max ${maxMB}MB allowed.`);
      return;
    }

    const nextFiles = [...images];
    nextFiles[index] = file;
    setImages(nextFiles);

    const nextPreviews = [...imagePreviews];
    if (nextPreviews[index]) URL.revokeObjectURL(nextPreviews[index]);
    nextPreviews[index] = URL.createObjectURL(file);
    setImagePreviews(nextPreviews);

    if (index === 0) {
      setErrors((p) => {
        if (!p.mainImage) return p;
        const next = { ...p };
        delete next.mainImage;
        return next;
      });
    }
    setSubmitError("");
  };

  const removeImage = (index) => {
    const nextFiles = [...images];
    nextFiles[index] = null;
    setImages(nextFiles);

    const nextPreviews = [...imagePreviews];
    if (nextPreviews[index]) URL.revokeObjectURL(nextPreviews[index]);
    nextPreviews[index] = null;
    setImagePreviews(nextPreviews);
  };

  const validateAll = async () => {
    setSubmitError("");

    const casted = {
      ...form,
      dailyRate: form.dailyRate === "" ? "" : Number(form.dailyRate),
      weeklyRate: form.weeklyRate === "" ? "" : Number(form.weeklyRate),
      seats: form.seats === "" ? "" : Number(form.seats),
      mileageKm: form.mileageKm === "" ? "" : Number(form.mileageKm),
    };

    try {
      await schema.validate(casted, { abortEarly: false });

      if (!images[0]) {
        setErrors((p) => ({ ...p, mainImage: "Main image is required" }));
        return false;
      }

      setErrors({});
      return true;
    } catch (err) {
      const next = {};
      if (err?.inner?.length) {
        err.inner.forEach((e) => {
          if (!next[e.path]) next[e.path] = e.message;
        });
      } else if (err?.path) {
        next[err.path] = err.message;
      }
      setErrors(next);
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await validateAll();
    if (!ok) {
      setSubmitError("Please fix the errors and try again.");
      return;
    }

    console.log("Vehicle form:", form);
    console.log("Images:", images);

    alert("Vehicle listing validated (Connect API)");
    nav("/owner/vehicles");
  };

  const errorList = Object.values(errors);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto p-4 sm:p-6">
        {/* Top bar */}
        <div className="flex items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => nav(-1)}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100"
            >
              <ArrowLeft size={18} />
              <span className="text-sm font-semibold">Back</span>
            </button>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">Add Vehicle</h1>
              <p className="text-sm text-slate-500">
                Create a new vehicle listing
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={() => nav("/owner/vehicles")}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="addVehicleForm"
              className="px-4 py-2 rounded-xl bg-[#FF6D3A] hover:bg-orange-600 font-semibold text-white"
            >
              Save Vehicle
            </button>
          </div>
        </div>

        {/* Error summary */}
        {(submitError || errorList.length > 0) && (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4">
            <div className="flex items-center gap-2 text-rose-700 font-semibold">
              <AlertCircle size={18} />
              <span>Fix the following:</span>
            </div>
            <ul className="mt-2 list-disc pl-5 text-sm text-rose-700 space-y-1">
              {submitError && <li>{submitError}</li>}
              {errorList.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>
        )}

        {/* ✅ single column form */}
        <form id="addVehicleForm" onSubmit={handleSubmit} className="space-y-6">
          {/* Photos */}
          <Section title="Photos" rightHint="Main + 4 optional">
            {errors.mainImage && (
              <p className="text-xs text-rose-600 mb-3">{errors.mainImage}</p>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {imagePreviews.map((img, idx) => (
                <div key={idx} className="relative">
                  <input
                    ref={(el) => (fileRefs.current[idx] = el)}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePickImage(idx)}
                  />

                  <button
                    type="button"
                    onClick={() => fileRefs.current[idx]?.click()}
                    className={`group relative w-full h-28 rounded-xl border-2 border-dashed overflow-hidden grid place-items-center
                      ${idx === 0 ? "border-slate-300" : "border-slate-200"}
                      bg-slate-50 hover:bg-white`}
                  >
                    {img ? (
                      <img
                        src={img}
                        alt={`vehicle-${idx}`}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-400">
                        {idx === 0 ? (
                          <Camera size={18} />
                        ) : (
                          <UploadCloud size={18} />
                        )}
                        <span className="text-xs font-semibold">
                          {idx === 0 ? "Main Image" : "Add"}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Click to upload
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition bg-black/10" />
                  </button>

                  {img && (
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-white border border-slate-200 shadow grid place-items-center hover:bg-slate-100"
                      title="Remove"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Tip: Use clear photos. Main image is shown on listings.
            </p>
          </Section>

          {/* Basic Info */}
          <Section title="Basic Information">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Title *" error={errors.title}>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="eg: Toyota Fortuner 2022"
                  className={inputClass(errors.title)}
                />
              </Field>

              <Field label="Vehicle Type *" error={errors.vehicleType}>
                <select
                  name="vehicleType"
                  value={form.vehicleType}
                  onChange={handleChange}
                  className={inputClass(errors.vehicleType)}
                >
                  <option value="car">Car</option>
                  <option value="suv">SUV</option>
                  <option value="van">Van</option>
                  <option value="bike">Bike</option>
                </select>
              </Field>

              <Field label="Brand *" error={errors.brand}>
                <input
                  name="brand"
                  value={form.brand}
                  onChange={handleChange}
                  placeholder="eg: Toyota"
                  className={inputClass(errors.brand)}
                />
              </Field>

              <Field label="Model *" error={errors.model}>
                <input
                  name="model"
                  value={form.model}
                  onChange={handleChange}
                  placeholder="eg: Fortuner"
                  className={inputClass(errors.model)}
                />
              </Field>

              <Field label="Year *" error={errors.year}>
                <input
                  name="year"
                  value={form.year}
                  onChange={handleChange}
                  placeholder="eg: 2022"
                  className={inputClass(errors.year)}
                />
              </Field>

              <Field label="Plate Number *" error={errors.plateNumber}>
                <input
                  name="plateNumber"
                  value={form.plateNumber}
                  onChange={handleChange}
                  placeholder="eg: BA 2 CHA 1234"
                  className={inputClass(errors.plateNumber)}
                />
              </Field>

              <Field label="Color">
                <input
                  name="color"
                  value={form.color}
                  onChange={handleChange}
                  placeholder="eg: White"
                  className={inputClass(false)}
                />
              </Field>

              <Field label="Seats" error={errors.seats}>
                <input
                  name="seats"
                  value={form.seats}
                  onChange={handleChange}
                  placeholder="eg: 7"
                  className={inputClass(errors.seats)}
                />
              </Field>
            </div>
          </Section>

          {/* Specs */}
          <Section title="Specifications">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Fuel Type">
                <select
                  name="fuelType"
                  value={form.fuelType}
                  onChange={handleChange}
                  className={inputClass(false)}
                >
                  <option value="petrol">Petrol</option>
                  <option value="diesel">Diesel</option>
                  <option value="electric">Electric</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </Field>

              <Field label="Transmission">
                <select
                  name="transmission"
                  value={form.transmission}
                  onChange={handleChange}
                  className={inputClass(false)}
                >
                  <option value="manual">Manual</option>
                  <option value="automatic">Automatic</option>
                </select>
              </Field>

              <Field label="Mileage (Km)" error={errors.mileageKm}>
                <input
                  name="mileageKm"
                  value={form.mileageKm}
                  onChange={handleChange}
                  placeholder="35000"
                  className={inputClass(errors.mileageKm)}
                />
              </Field>

              <Field label="Driver Option">
                <select
                  name="driverOption"
                  value={form.driverOption}
                  onChange={handleChange}
                  className={inputClass(false)}
                >
                  <option value="self_drive">Self Drive</option>
                  <option value="with_driver">With Driver</option>
                  <option value="both">Both</option>
                </select>
              </Field>
            </div>
          </Section>

          {/* Pricing + Location */}
          <Section title="Pricing & Location">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Daily Rate (Rs) *" error={errors.dailyRate}>
                <input
                  name="dailyRate"
                  value={form.dailyRate}
                  onChange={handleChange}
                  placeholder="12000"
                  className={inputClass(errors.dailyRate)}
                />
              </Field>

              <Field label="Weekly Rate (Rs)" error={errors.weeklyRate}>
                <input
                  name="weeklyRate"
                  value={form.weeklyRate}
                  onChange={handleChange}
                  placeholder="70000"
                  className={inputClass(errors.weeklyRate)}
                />
              </Field>

              <Field label="City *" error={errors.city}>
                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="Kathmandu"
                  className={inputClass(errors.city)}
                />
              </Field>

              <Field label="Pick-up Address *" error={errors.pickupAddress}>
                <input
                  name="pickupAddress"
                  value={form.pickupAddress}
                  onChange={handleChange}
                  placeholder="Boudha, Kathmandu"
                  className={inputClass(errors.pickupAddress)}
                />
              </Field>

              <Field label="Availability">
                <select
                  name="availabilityStatus"
                  value={form.availabilityStatus}
                  onChange={handleChange}
                  className={inputClass(false)}
                >
                  <option value="available">Available</option>
                  <option value="unavailable">Unavailable</option>
                </select>
              </Field>
            </div>

            <Field
              label="Description"
              error={errors.description}
              className="mt-4"
            >
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Tell customers about your vehicle..."
                rows={4}
                className={inputClass(errors.description)}
              />
            </Field>

            {/* Actions */}
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => nav("/owner/vehicles")}
                className="px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-3 rounded-xl bg-[#FF6D3A] hover:bg-orange-600 font-semibold text-white"
              >
                Save Vehicle
              </button>
            </div>
          </Section>
        </form>
      </div>
    </div>
  );
};

const Section = ({ title, rightHint, children }) => (
  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-base font-bold text-slate-800">{title}</h2>
      {rightHint && <span className="text-xs text-slate-500">{rightHint}</span>}
    </div>
    {children}
  </div>
);

const Field = ({ label, children, error, className = "" }) => (
  <div className={className}>
    <label className="block text-sm font-semibold text-slate-700 mb-2">
      {label}
    </label>
    {children}
    {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
  </div>
);

const inputClass = (hasError) =>
  `w-full px-4 py-3 border rounded-xl outline-none transition bg-white ${
    hasError
      ? "border-rose-300 focus:ring-2 focus:ring-rose-200"
      : "border-slate-200 focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
  }`;

export default AddVehicle;
