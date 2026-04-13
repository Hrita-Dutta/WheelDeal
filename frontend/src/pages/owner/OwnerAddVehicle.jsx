import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Camera,
  UploadCloud,
  X,
  ArrowLeft,
  AlertCircle,
  ChevronDown,
  Check,
} from "lucide-react";
import axios from "axios";
import { useSelector } from "react-redux";
import { Formik } from "formik";
import * as yup from "yup";
import uploadToCloudinary from "../../utils/uploadToClaudinary.js";

const API_BASE = "http://localhost:8080/api";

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

  category: yup
    .string()
    .nullable()
    .oneOf(
      ["tour", "wedding", "luxury", "economy", "electric", "with_driver", ""],
      "Invalid category",
    ),
  tagsText: yup.string().trim().max(120, "Tags are too long"),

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
  driverFeePerDay: yup
    .number()
    .transform((v, o) => (o === "" || o == null ? undefined : v))
    .typeError("Driver fee must be a number")
    .min(0, "Driver fee cannot be negative"),
});

const initialValues = {
  title: "",
  brand: "",
  model: "",
  year: "",
  vehicleType: "car",
  category: "",
  tagsText: "",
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
  driverFeePerDay: "",
};

const TAG_OPTIONS = [
  { value: "premium", label: "Premium" },
  { value: "family_friendly", label: "Family Friendly" },
  { value: "long_trip", label: "Long Trip" },
  { value: "event_ready", label: "Event Ready" },
  { value: "fuel_efficient", label: "Fuel Efficient" },
  { value: "spacious", label: "Spacious" },
  { value: "city_friendly", label: "City Friendly" },
];

const TAG_OPTIONS_BY_CATEGORY = {
  tour: ["long_trip", "family_friendly", "spacious", "fuel_efficient"],
  wedding: ["premium", "event_ready", "spacious"],
  luxury: ["premium", "event_ready", "spacious"],
  economy: ["fuel_efficient", "city_friendly"],
  electric: ["fuel_efficient", "city_friendly", "premium"],
  with_driver: ["event_ready", "premium", "family_friendly"],
};

const TAG_OPTIONS_BY_VEHICLE_TYPE = {
  car: ["city_friendly", "fuel_efficient", "premium"],
  suv: ["spacious", "long_trip", "premium", "family_friendly"],
  van: ["spacious", "family_friendly", "long_trip"],
  bike: ["city_friendly", "fuel_efficient"],
};

const MAX_IMAGES = 5;
const MAX_MB = 5;

const toNumberOrZero = (v) => {
  if (v === "" || v === null || v === undefined) return 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const parseTagsText = (value) =>
  [...new Set(
    String(value || "")
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean),
  )].slice(0, 7);

const getRelevantTagOptions = (category, vehicleType) => {
  const allowedValues = [
    ...(TAG_OPTIONS_BY_CATEGORY[category] || []),
    ...(TAG_OPTIONS_BY_VEHICLE_TYPE[vehicleType] || []),
  ];

  const allowedSet = new Set(allowedValues);

  return TAG_OPTIONS.filter((tag) => allowedSet.has(tag.value));
};

const AddVehicle = () => {
  const nav = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const tokenFromRedux = useSelector((state) => state.auth.token);
  const token = tokenFromRedux || localStorage.getItem("token");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [imageUrls, setImageUrls] = useState(Array(MAX_IMAGES).fill(null));
  const [uploadingIndex, setUploadingIndex] = useState(null);
  const [imagePreviews, setImagePreviews] = useState(
    Array(MAX_IMAGES).fill(null),
  );
  const [mainImageError, setMainImageError] = useState("");

  const fileRefs = useRef([]);
  const [fetchedVehicle, setFetchedVehicle] = useState(null);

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

        const res = await axios.get(`${API_BASE}/owner/vehicles/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const v = res.data.vehicle;

        setFetchedVehicle({
          title: v.title || "",
          brand: v.brand || "",
          model: v.model || "",
          year: v.year || "",
          vehicleType: v.vehicleType || "car",
          category: v.category || "",
          tagsText: Array.isArray(v.tags) ? v.tags.join(", ") : "",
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
          driverFeePerDay: v.driverFeePerDay ?? "",
        });

        const existingArr = Array.isArray(v.imageUrls) ? v.imageUrls : [];
        const nextUrls = Array(MAX_IMAGES).fill(null);

        if (existingArr.length) {
          for (let i = 0; i < Math.min(MAX_IMAGES, existingArr.length); i++) {
            nextUrls[i] = existingArr[i];
          }
        } else if (v.imageUrl) {
          nextUrls[0] = v.imageUrl;
        }

        setImageUrls(nextUrls);
        setImagePreviews(nextUrls);
      } catch (err) {
        setSubmitError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchVehicle();
  }, [id, isEdit, token]);

  const handlePickImage = (index) => async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_MB * 1024 * 1024) {
      setSubmitError(`Image too large. Max ${MAX_MB}MB allowed.`);
      return;
    }

    setSubmitError("");
    if (index === 0) setMainImageError("");

    const localPreview = URL.createObjectURL(file);
    setImagePreviews((prev) => {
      const next = [...prev];
      if (next[index]?.startsWith("blob:")) URL.revokeObjectURL(next[index]);
      next[index] = localPreview;
      return next;
    });

    try {
      setUploadingIndex(index);

      const { secureUrl } = await uploadToCloudinary(file, "vehicles");

      setImageUrls((prev) => {
        const next = [...prev];
        next[index] = secureUrl;
        return next;
      });

      setImagePreviews((prev) => {
        const next = [...prev];
        if (next[index]?.startsWith("blob:")) URL.revokeObjectURL(next[index]);
        next[index] = secureUrl;
        return next;
      });
    } catch (err) {
      setSubmitError(err.message || "Image upload failed");

      setImagePreviews((prev) => {
        const next = [...prev];
        if (next[index]?.startsWith("blob:")) URL.revokeObjectURL(next[index]);
        next[index] = null;
        return next;
      });

      setImageUrls((prev) => {
        const next = [...prev];
        next[index] = null;
        return next;
      });
    } finally {
      setUploadingIndex(null);
    }
  };

  const removeImage = (index) => {
    setImagePreviews((prev) => {
      const next = [...prev];
      if (next[index]?.startsWith("blob:")) URL.revokeObjectURL(next[index]);
      next[index] = null;
      return next;
    });

    setImageUrls((prev) => {
      const next = [...prev];
      next[index] = null;
      return next;
    });

    if (index === 0) setMainImageError("Main image is required");
  };

  const computePayload = (values) => ({
    ...values,
    category: values.category || null,
    tags: parseTagsText(values.tagsText),
    seats: values.seats === "" ? null : Number(values.seats),
    mileageKm: values.mileageKm === "" ? null : Number(values.mileageKm),
    dailyRate: toNumberOrZero(values.dailyRate),
    weeklyRate: values.weeklyRate === "" ? null : Number(values.weeklyRate),
    driverFeePerDay: toNumberOrZero(values.driverFeePerDay),
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 grid place-items-center">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          Loading vehicle...
        </div>
      </div>
    );
  }

  const isUploadingAny = uploadingIndex !== null;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto p-4 sm:p-6">
        <div className="flex items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-start gap-3 flex-col">
            <button
              type="button"
              onClick={() => nav(-1)}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100"
            >
              <ArrowLeft size={18} />
              <span className="text-sm font-semibold">Back</span>
            </button>

            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                {isEdit ? "Edit Vehicle" : "Add Vehicle"}
              </h1>
              <p className="text-sm text-slate-500">
                {isEdit
                  ? "Update your listing"
                  : "Create a new vehicle listing"}
              </p>
            </div>
          </div>
        </div>

        <Formik
          initialValues={fetchedVehicle || initialValues}
          enableReinitialize
          validationSchema={validationSchema}
          validateOnBlur
          validateOnChange={false}
          onSubmit={async (values, { setSubmitting }) => {
            if (!token) {
              setSubmitError("Token missing. Please login again.");
              setSubmitting(false);
              return;
            }

            if (!imageUrls[0]) {
              setMainImageError("Main image is required");
              setSubmitError("Please fix the errors and try again.");
              setSubmitting(false);
              return;
            }

            if (isUploadingAny) {
              setSubmitError("Please wait... image is still uploading.");
              setSubmitting(false);
              return;
            }

            try {
              setSaving(true);
              setSubmitError("");
              setMainImageError("");

              const cleanedImageUrls = imageUrls
                .filter(Boolean)
                .map((u) => String(u).trim())
                .filter((u) => u.length > 0)
                .slice(0, MAX_IMAGES);

              const payload = {
                ...computePayload(values),
                imageUrl: cleanedImageUrls[0] || null,
                imageUrls: cleanedImageUrls,
              };

              console.log("SENDING PAYLOAD:", payload);

              if (!isEdit) {
                await axios.post(`${API_BASE}/owner/vehicles`, payload, {
                  headers: { Authorization: `Bearer ${token}` },
                });
              } else {
                await axios.put(`${API_BASE}/owner/vehicles/${id}`, payload, {
                  headers: { Authorization: `Bearer ${token}` },
                });
              }

              alert(isEdit ? "Vehicle updated" : "Vehicle added");
              nav("/owner/vehicles");
            } catch (err) {
              setSubmitError(err.response?.data?.message || err.message);
            } finally {
              setSaving(false);
              setSubmitting(false);
            }
          }}
        >
          {({
            values,
            errors,
            touched,
            handleChange,
            handleBlur,
            handleSubmit,
            isSubmitting,
            submitCount,
            setFieldValue,
          }) => {
            const errorList = Object.values(errors);
            const showSummary =
              submitError ||
              mainImageError ||
              (submitCount > 0 && errorList.length > 0);
            const relevantTagOptions = getRelevantTagOptions(
              values.category,
              values.vehicleType,
            );

            const syncRelevantTags = (nextCategory, nextVehicleType) => {
              const allowedTags = new Set(
                getRelevantTagOptions(nextCategory, nextVehicleType).map(
                  (tag) => tag.value,
                ),
              );

              const nextTags = parseTagsText(values.tagsText).filter((tag) =>
                allowedTags.has(tag),
              );

              setFieldValue("tagsText", nextTags.join(", "));
            };

            return (
              <>
                <div className="hidden sm:flex items-center justify-end gap-2 mb-4">
                  <button
                    type="button"
                    onClick={() => nav("/owner/vehicles")}
                    className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 font-semibold text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={saving || isSubmitting || isUploadingAny}
                    className="px-4 py-2 rounded-xl bg-[#FF6D3A] hover:bg-orange-600 font-semibold text-white disabled:opacity-60"
                  >
                    {isUploadingAny
                      ? "Uploading..."
                      : saving
                        ? "Saving..."
                        : "Save Vehicle"}
                  </button>
                </div>

                {showSummary && (
                  <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4">
                    <div className="flex items-center gap-2 text-rose-700 font-semibold">
                      <AlertCircle size={18} />
                      <span>Fix the following:</span>
                    </div>

                    <ul className="mt-2 list-disc pl-5 text-sm text-rose-700 space-y-1">
                      {submitError && <li>{submitError}</li>}
                      {mainImageError && <li>{mainImageError}</li>}
                      {submitCount > 0 &&
                        errorList.map((m, i) => <li key={i}>{m}</li>)}
                    </ul>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  <Section title="Photos" rightHint="Main + 4 optional">
                    {mainImageError && (
                      <p className="text-xs text-rose-600 mb-3">
                        {mainImageError}
                      </p>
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
                            disabled={uploadingIndex === idx}
                            className={`group relative w-full h-45 rounded-xl border-2 border-dashed overflow-hidden grid place-items-center
                              ${idx === 0 ? "border-slate-300" : "border-slate-200"}
                              bg-slate-50 hover:bg-white disabled:opacity-60`}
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

                          {uploadingIndex === idx && (
                            <div className="mt-2 text-xs text-slate-500">
                              Uploading image please wait...
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </Section>

                  <Section title="Basic Information">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field
                        label="Title *"
                        error={
                          touched.title && errors.title ? errors.title : ""
                        }
                      >
                        <input
                          name="title"
                          value={values.title}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="e.g. Toyota Fortuner 2022"
                          className={inputClass(touched.title && errors.title)}
                        />
                      </Field>

                      <Field
                        label="Vehicle Type *"
                        error={
                          touched.vehicleType && errors.vehicleType
                            ? errors.vehicleType
                            : ""
                        }
                      >
                        <SelectField
                          name="vehicleType"
                          value={values.vehicleType}
                          onChange={(e) => {
                            handleChange(e);
                            syncRelevantTags(values.category, e.target.value);
                          }}
                          onBlur={handleBlur}
                          hasError={touched.vehicleType && errors.vehicleType}
                        >
                          <option value="car">Car</option>
                          <option value="suv">SUV</option>
                          <option value="van">Van</option>
                          <option value="bike">Bike</option>
                        </SelectField>
                      </Field>

                      <Field
                        label="Category"
                        error={
                          touched.category && errors.category
                            ? errors.category
                            : ""
                        }
                      >
                        <SelectField
                          name="category"
                          value={values.category}
                          onChange={(e) => {
                            handleChange(e);
                            syncRelevantTags(e.target.value, values.vehicleType);
                          }}
                          onBlur={handleBlur}
                          hasError={touched.category && errors.category}
                        >
                          <option value="">-- Select Category --</option>
                          <option value="tour">Tour Vehicle</option>
                          <option value="wedding">Wedding Vehicle</option>
                          <option value="luxury">Luxury Vehicle</option>
                          <option value="economy">Economy Vehicle</option>
                          <option value="electric">Electric Vehicle</option>
                          <option value="with_driver">With Driver</option>
                        </SelectField>
                      </Field>

                      <Field
                        label="Secondary Tags"
                        hint="Optional. Shown based on category and vehicle type"
                        error={
                          touched.tagsText && errors.tagsText
                            ? errors.tagsText
                            : ""
                        }
                      >
                        {relevantTagOptions.length > 0 ? (
                          <div className="grid grid-cols-2 gap-3">
                            {relevantTagOptions.map((tag) => {
                            const selected = parseTagsText(values.tagsText).includes(
                              tag.value,
                            );

                            return (
                              <button
                                key={tag.value}
                                type="button"
                                onClick={() => {
                                  const currentTags = parseTagsText(values.tagsText);
                                  const nextTags = selected
                                    ? currentTags.filter((item) => item !== tag.value)
                                    : [...currentTags, tag.value].slice(0, 7);
                                  setFieldValue("tagsText", nextTags.join(", "));
                                }}
                                className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                                  selected
                                    ? "border-[var(--wd-primary)] bg-[var(--wd-primary-soft)] text-[var(--wd-primary)]"
                                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                                }`}
                              >
                                <span>{tag.label}</span>
                                <span
                                  className={`grid h-5 w-5 place-items-center rounded-full border ${
                                    selected
                                      ? "border-[var(--wd-primary)] bg-[var(--wd-primary)] text-white"
                                      : "border-slate-300 bg-white text-transparent"
                                  }`}
                                >
                                  <Check size={12} />
                                </span>
                              </button>
                            );
                            })}
                          </div>
                        ) : (
                          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
                            Select a category or vehicle type to see relevant tags.
                          </div>
                        )}
                      </Field>

                      <Field
                        label="Brand *"
                        error={
                          touched.brand && errors.brand ? errors.brand : ""
                        }
                      >
                        <input
                          name="brand"
                          value={values.brand}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="e.g. Toyota"
                          className={inputClass(touched.brand && errors.brand)}
                        />
                      </Field>

                      <Field
                        label="Model *"
                        error={
                          touched.model && errors.model ? errors.model : ""
                        }
                      >
                        <input
                          name="model"
                          value={values.model}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="e.g. Fortuner"
                          className={inputClass(touched.model && errors.model)}
                        />
                      </Field>

                      <Field
                        label="Year *"
                        error={touched.year && errors.year ? errors.year : ""}
                      >
                        <input
                          name="year"
                          value={values.year}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="e.g. 2022"
                          className={inputClass(touched.year && errors.year)}
                        />
                      </Field>

                      <Field
                        label="Plate Number *"
                        error={
                          touched.plateNumber && errors.plateNumber
                            ? errors.plateNumber
                            : ""
                        }
                      >
                        <input
                          name="plateNumber"
                          value={values.plateNumber}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="e.g. BA 12 PA 3456"
                          className={inputClass(
                            touched.plateNumber && errors.plateNumber,
                          )}
                        />
                      </Field>

                      <Field label="Color">
                        <input
                          name="color"
                          value={values.color}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="e.g. Black"
                          className={inputClass(false)}
                        />
                      </Field>

                      <Field
                        label="Seats"
                        error={
                          touched.seats && errors.seats ? errors.seats : ""
                        }
                      >
                        <input
                          type="number"
                          inputMode="numeric"
                          min={1}
                          name="seats"
                          value={values.seats}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="e.g. 5"
                          className={inputClass(touched.seats && errors.seats)}
                        />
                      </Field>
                    </div>
                  </Section>

                  <Section title="Specifications">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field label="Fuel Type">
                        <SelectField
                          name="fuelType"
                          value={values.fuelType}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          hasError={false}
                        >
                          <option value="petrol">Petrol</option>
                          <option value="diesel">Diesel</option>
                          <option value="electric">Electric</option>
                          <option value="hybrid">Hybrid</option>
                        </SelectField>
                      </Field>

                      <Field label="Transmission">
                        <SelectField
                          name="transmission"
                          value={values.transmission}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          hasError={false}
                        >
                          <option value="manual">Manual</option>
                          <option value="automatic">Automatic</option>
                        </SelectField>
                      </Field>

                      <Field
                        label="Mileage (Km)"
                        error={
                          touched.mileageKm && errors.mileageKm
                            ? errors.mileageKm
                            : ""
                        }
                      >
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          name="mileageKm"
                          value={values.mileageKm}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="e.g. 45000"
                          className={inputClass(
                            touched.mileageKm && errors.mileageKm,
                          )}
                        />
                      </Field>

                      <Field label="Driver Option">
                        <SelectField
                          name="driverOption"
                          value={values.driverOption}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          hasError={false}
                        >
                          <option value="self_drive">Self Drive</option>
                          <option value="with_driver">With Driver</option>
                          <option value="both">Both</option>
                        </SelectField>
                      </Field>
                    </div>
                  </Section>

                  <Section title="Pricing & Location">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Field
                        label="Daily Rate (Rs) *"
                        error={
                          touched.dailyRate && errors.dailyRate
                            ? errors.dailyRate
                            : ""
                        }
                      >
                        <input
                          type="number"
                          inputMode="decimal"
                          min={0}
                          name="dailyRate"
                          value={values.dailyRate}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="e.g. 6000"
                          className={inputClass(
                            touched.dailyRate && errors.dailyRate,
                          )}
                        />
                      </Field>

                      <Field
                        label="Weekly Rate (Rs)"
                        error={
                          touched.weeklyRate && errors.weeklyRate
                            ? errors.weeklyRate
                            : ""
                        }
                      >
                        <input
                          type="number"
                          inputMode="decimal"
                          min={0}
                          name="weeklyRate"
                          value={values.weeklyRate}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="e.g. 35000"
                          className={inputClass(
                            touched.weeklyRate && errors.weeklyRate,
                          )}
                        />
                      </Field>

                      <Field
                        label="Driver Fee / Day (Rs)"
                        error={
                          touched.driverFeePerDay && errors.driverFeePerDay
                            ? errors.driverFeePerDay
                            : ""
                        }
                      >
                        <input
                          type="number"
                          inputMode="decimal"
                          min={0}
                          name="driverFeePerDay"
                          value={values.driverFeePerDay ?? ""}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="e.g. 1500"
                          className={inputClass(
                            touched.driverFeePerDay && errors.driverFeePerDay,
                          )}
                        />
                      </Field>

                      <Field
                        label="City *"
                        error={touched.city && errors.city ? errors.city : ""}
                      >
                        <input
                          name="city"
                          value={values.city}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="e.g. Kathmandu"
                          className={inputClass(touched.city && errors.city)}
                        />
                      </Field>

                      <Field
                        label="Pick-up Address *"
                        error={
                          touched.pickupAddress && errors.pickupAddress
                            ? errors.pickupAddress
                            : ""
                        }
                      >
                        <input
                          name="pickupAddress"
                          value={values.pickupAddress}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="e.g. New Baneshwor, Kathmandu"
                          className={inputClass(
                            touched.pickupAddress && errors.pickupAddress,
                          )}
                        />
                      </Field>

                      <Field label="Availability">
                        <SelectField
                          name="availabilityStatus"
                          value={values.availabilityStatus}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          hasError={false}
                        >
                          <option value="available">Available</option>
                          <option value="unavailable">Unavailable</option>
                        </SelectField>
                      </Field>
                    </div>

                    <Field
                      label="Description"
                      error={
                        touched.description && errors.description
                          ? errors.description
                          : ""
                      }
                      className="mt-4"
                    >
                      <textarea
                        name="description"
                        value={values.description}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        rows={4}
                        placeholder="Write a short description (condition, features, pickup details...)"
                        className={inputClass(
                          touched.description && errors.description,
                        )}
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
                        disabled={saving || isSubmitting || isUploadingAny}
                        className="px-5 py-3 rounded-xl bg-[#FF6D3A] hover:bg-orange-600 font-semibold text-white disabled:opacity-60"
                      >
                        {isUploadingAny
                          ? "Uploading..."
                          : saving
                            ? "Saving..."
                            : "Save Vehicle"}
                      </button>
                    </div>
                  </Section>
                </form>
              </>
            );
          }}
        </Formik>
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

const Field = ({ label, children, error, hint = "", className = "" }) => (
  <div className={className}>
    <div className="mb-2 flex items-center justify-between gap-3">
      <label className="block text-sm font-semibold text-slate-700">
        {label}
      </label>
      {hint && <span className="text-[11px] text-slate-500">{hint}</span>}
    </div>
    {children}
    {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
  </div>
);

const SelectField = ({
  name,
  value,
  onChange,
  onBlur,
  hasError,
  children,
}) => (
  <div className="relative">
    <select
      name={name}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      className={`${inputClass(hasError)} appearance-none pr-11`}
    >
      {children}
    </select>
    <ChevronDown
      size={18}
      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
    />
  </div>
);

const inputClass = (hasError) =>
  `w-full px-4 py-3 border rounded-xl outline-none transition bg-white shadow-sm ${
    hasError
      ? "border-rose-300 focus:ring-2 focus:ring-rose-200"
      : "border-slate-200 hover:border-slate-300 focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
  }`;

export default AddVehicle;
