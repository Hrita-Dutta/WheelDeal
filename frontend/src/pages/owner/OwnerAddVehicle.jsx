import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Camera, UploadCloud, X, ArrowLeft, AlertCircle } from "lucide-react";
import axios from "axios";
import { useSelector } from "react-redux";
import { useFormik } from "formik";
import * as yup from "yup";

const validationSchema = yup.object({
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
  const { id } = useParams();
  const isEdit = Boolean(id);

  // token from redux
  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // images UI
  const [images, setImages] = useState([null, null, null, null, null]);
  const [imagePreviews, setImagePreviews] = useState([
    null,
    null,
    null,
    null,
    null,
  ]);
  const [mainImageError, setMainImageError] = useState("");

  const fileRefs = useRef([]);

  const formik = useFormik({
    initialValues: {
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
    },
    validationSchema,
    validateOnBlur: true,
    validateOnChange: false,
    onSubmit: async (values) => {
      if (!token) {
        setSubmitError("Token missing. Please login again.");
        return;
      }

      const hasMainImage = images[0] || (isEdit && Boolean(imagePreviews[0]));
      if (!hasMainImage) {
        setMainImageError("Main image is required");
        setSubmitError("Please fix the errors and try again.");
        return;
      }

      try {
        setSaving(true);
        setSubmitError("");
        setMainImageError("");

        const payload = {
          ...values,
          seats: values.seats === "" ? null : Number(values.seats),
          mileageKm: values.mileageKm === "" ? null : Number(values.mileageKm),
          dailyRate: Number(values.dailyRate),
          weeklyRate:
            values.weeklyRate === "" ? null : Number(values.weeklyRate),
        };

        if (!isEdit) {
          await axios.post(
            "http://localhost:8080/api/owner/vehicles",
            payload,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
        } else {
          await axios.put(
            `http://localhost:8080/api/owner/vehicles/${id}`,
            payload,
            { headers: { Authorization: `Bearer ${token}` } },
          );
        }

        alert(isEdit ? "Vehicle updated" : "Vehicle added");
        nav("/owner/vehicles");
      } catch (err) {
        setSubmitError(err.response?.data?.message || err.message);
      } finally {
        setSaving(false);
      }
    },
  });

  // Fetch vehicle by id (Edit mode)
  useEffect(() => {
    const fetchVehicle = async () => {
      if (!isEdit) return;
      if (!token) {
        setSubmitError("Token missing. Please login again.");
        return;
      }

      try {
        setLoading(true);
        setSubmitError("");

        const res = await axios.get(
          `http://localhost:8080/api/owner/vehicles/${id}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );

        const v = res.data.vehicle;

        formik.setValues({
          title: v.title || "",
          brand: v.brand || "",
          model: v.model || "",
          year: v.year || "",
          vehicleType: v.vehicleType || "car",
          plateNumber: v.plateNumber || "",
          color: v.color || "",
          seats: v.seats ?? "",
          fuelType: v.fuelType || "petrol",
          transmission: v.transmission || "manual",
          mileageKm: v.mileageKm ?? "",
          dailyRate: v.dailyRate ?? "",
          weeklyRate: v.weeklyRate ?? "",
          driverOption: v.driverOption || "self_drive",
          city: v.city || "",
          pickupAddress: v.pickupAddress || "",
          description: v.description || "",
          availabilityStatus: v.availabilityStatus || "available",
        });

        const nextPreviews = [null, null, null, null, null];
        if (v.imageUrl) nextPreviews[0] = v.imageUrl;
        setImagePreviews(nextPreviews);
        setImages([null, null, null, null, null]);
      } catch (err) {
        setSubmitError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchVehicle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit, token]);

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
    if (nextPreviews[index]?.startsWith("blob:")) {
      URL.revokeObjectURL(nextPreviews[index]);
    }
    nextPreviews[index] = URL.createObjectURL(file);
    setImagePreviews(nextPreviews);

    if (index === 0) setMainImageError("");
    setSubmitError("");
  };

  const removeImage = (index) => {
    const nextFiles = [...images];
    nextFiles[index] = null;
    setImages(nextFiles);

    const nextPreviews = [...imagePreviews];
    if (nextPreviews[index]?.startsWith("blob:")) {
      URL.revokeObjectURL(nextPreviews[index]);
    }
    nextPreviews[index] = null;
    setImagePreviews(nextPreviews);
  };

  const errorList = Object.values(formik.errors);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 grid place-items-center">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          Loading vehicle...
        </div>
      </div>
    );
  }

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
              <h1 className="text-2xl font-bold text-slate-900">
                {isEdit ? "Edit Vehicle" : "Add Vehicle"}
              </h1>
              <p className="text-sm text-slate-500">
                {isEdit
                  ? "Update your listing"
                  : "Create a new vehicle listing"}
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
              type="button"
              onClick={formik.handleSubmit}
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-[#FF6D3A] hover:bg-orange-600 font-semibold text-white disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Vehicle"}
            </button>
          </div>
        </div>

        {/* Error summary */}
        {(submitError || errorList.length > 0 || mainImageError) && (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4">
            <div className="flex items-center gap-2 text-rose-700 font-semibold">
              <AlertCircle size={18} />
              <span>Fix the following:</span>
            </div>
            <ul className="mt-2 list-disc pl-5 text-sm text-rose-700 space-y-1">
              {submitError && <li>{submitError}</li>}
              {mainImageError && <li>{mainImageError}</li>}
              {errorList.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>
        )}

        {/* single column form */}
        <form onSubmit={formik.handleSubmit} className="space-y-6">
          {/* Photos */}
          <Section title="Photos" rightHint="Main + 4 optional">
            {mainImageError && (
              <p className="text-xs text-rose-600 mb-3">{mainImageError}</p>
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
          </Section>

          {/* Basic Information */}
          <Section title="Basic Information">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Title *" error={formik.errors.title}>
                <input
                  name="title"
                  value={formik.values.title}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={inputClass(formik.errors.title)}
                />
              </Field>

              <Field label="Vehicle Type *" error={formik.errors.vehicleType}>
                <select
                  name="vehicleType"
                  value={formik.values.vehicleType}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={inputClass(formik.errors.vehicleType)}
                >
                  <option value="car">Car</option>
                  <option value="suv">SUV</option>
                  <option value="van">Van</option>
                  <option value="bike">Bike</option>
                </select>
              </Field>

              <Field label="Brand *" error={formik.errors.brand}>
                <input
                  name="brand"
                  value={formik.values.brand}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={inputClass(formik.errors.brand)}
                />
              </Field>

              <Field label="Model *" error={formik.errors.model}>
                <input
                  name="model"
                  value={formik.values.model}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={inputClass(formik.errors.model)}
                />
              </Field>

              <Field label="Year *" error={formik.errors.year}>
                <input
                  name="year"
                  value={formik.values.year}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={inputClass(formik.errors.year)}
                />
              </Field>

              <Field label="Plate Number *" error={formik.errors.plateNumber}>
                <input
                  name="plateNumber"
                  value={formik.values.plateNumber}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={inputClass(formik.errors.plateNumber)}
                />
              </Field>

              <Field label="Color">
                <input
                  name="color"
                  value={formik.values.color}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={inputClass(false)}
                />
              </Field>

              <Field label="Seats" error={formik.errors.seats}>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  name="seats"
                  value={formik.values.seats}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={inputClass(formik.errors.seats)}
                />
              </Field>
            </div>
          </Section>

          {/* Specifications */}
          <Section title="Specifications">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Fuel Type">
                <select
                  name="fuelType"
                  value={formik.values.fuelType}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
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
                  value={formik.values.transmission}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={inputClass(false)}
                >
                  <option value="manual">Manual</option>
                  <option value="automatic">Automatic</option>
                </select>
              </Field>

              <Field label="Mileage (Km)" error={formik.errors.mileageKm}>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  name="mileageKm"
                  value={formik.values.mileageKm}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={inputClass(formik.errors.mileageKm)}
                />
              </Field>

              <Field label="Driver Option">
                <select
                  name="driverOption"
                  value={formik.values.driverOption}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={inputClass(false)}
                >
                  <option value="self_drive">Self Drive</option>
                  <option value="with_driver">With Driver</option>
                  <option value="both">Both</option>
                </select>
              </Field>
            </div>
          </Section>

          {/* Pricing & Location */}
          <Section title="Pricing & Location">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Daily Rate (Rs) *" error={formik.errors.dailyRate}>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  name="dailyRate"
                  value={formik.values.dailyRate}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={inputClass(formik.errors.dailyRate)}
                />
              </Field>

              <Field label="Weekly Rate (Rs)" error={formik.errors.weeklyRate}>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  name="weeklyRate"
                  value={formik.values.weeklyRate}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={inputClass(formik.errors.weeklyRate)}
                />
              </Field>

              <Field label="City *" error={formik.errors.city}>
                <input
                  name="city"
                  value={formik.values.city}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={inputClass(formik.errors.city)}
                />
              </Field>

              <Field
                label="Pick-up Address *"
                error={formik.errors.pickupAddress}
              >
                <input
                  name="pickupAddress"
                  value={formik.values.pickupAddress}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={inputClass(formik.errors.pickupAddress)}
                />
              </Field>

              <Field label="Availability">
                <select
                  name="availabilityStatus"
                  value={formik.values.availabilityStatus}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={inputClass(false)}
                >
                  <option value="available">Available</option>
                  <option value="unavailable">Unavailable</option>
                </select>
              </Field>
            </div>

            <Field
              label="Description"
              error={formik.errors.description}
              className="mt-4"
            >
              <textarea
                name="description"
                value={formik.values.description}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                rows={4}
                className={inputClass(formik.errors.description)}
              />
            </Field>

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
                disabled={saving}
                className="px-5 py-3 rounded-xl bg-[#FF6D3A] hover:bg-orange-600 font-semibold text-white disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Vehicle"}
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
