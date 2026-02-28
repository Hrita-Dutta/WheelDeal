const getEnv = (viteKey, craKey) => {
  if (typeof import.meta !== "undefined" && import.meta.env?.[viteKey]) {
    return import.meta.env[viteKey];
  }
  return "";
};

const CLOUD_NAME = getEnv("VITE_CLOUDINARY_CLOUD_NAME");

const UPLOAD_PRESET = getEnv("VITE_CLOUDINARY_UPLOAD_PRESET");

const BASE_FOLDER = getEnv("VITE_CLOUDINARY_FOLDER") || "WheelDeal";

const uploadToCloudinary = async (file, folder = "") => {
  if (!file) throw new Error("No file selected");
  if (!CLOUD_NAME) throw new Error("Cloudinary cloud name missing in .env");
  if (!UPLOAD_PRESET)
    throw new Error("Cloudinary upload preset missing in .env");

  const finalFolder =
    BASE_FOLDER && folder ? `${BASE_FOLDER}/${folder}` : BASE_FOLDER || folder;

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);

  if (finalFolder) formData.append("folder", finalFolder);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: "POST", body: formData },
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(errText || "Image upload failed");
  }

  const data = await response.json();
  return {
    secureUrl: data.secure_url,
    publicId: data.public_id,
  };
};

export default uploadToCloudinary;
