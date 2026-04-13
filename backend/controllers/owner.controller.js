const db = require("../models");
const bcrypt = require("bcrypt");
const createNotification = require("../utils/createNotification");

const sanitizeVehicleTags = (tags) => {
  if (!Array.isArray(tags)) return [];

  return [...new Set(
    tags
      .map((tag) => String(tag || "").trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 7),
  )];
};

// ADD Vehicle
exports.addVehicle = async (req, res, next) => {
  try {
    const imageUrls = Array.isArray(req.body.imageUrls)
      ? req.body.imageUrls.slice(0, 5)
      : [];
    const tags = sanitizeVehicleTags(req.body.tags);

    const vehicle = await db.Vehicle.create({
      ...req.body,
      category: req.body.category || null,
      tags,

      imageUrls,
      imageUrl: req.body.imageUrl || imageUrls[0] || null,
      ownerId: req.userId,
    });

    const admins = await db.User.findAll({
      where: { role: "admin" },
      attributes: ["id"],
    });

    await Promise.all(
      admins.map((admin) =>
        createNotification({
          userId: admin.id,
          title: "New Vehicle Awaiting Approval",
          message: `A new vehicle listing for ${
            vehicle.title || `${vehicle.brand} ${vehicle.model}`.trim() || "a vehicle"
          } has been submitted and is waiting for review.`,
          type: "admin_vehicle_approval",
        }),
      ),
    );

    return res
      .status(201)
      .json({ message: "Vehicle added successfully", vehicle });
  } catch (err) {
    next(err);
  }
};

// GET all vehicles for this owner
exports.getMyVehicles = async (req, res, next) => {
  try {
    const vehicles = await db.Vehicle.findAll({
      where: { ownerId: req.userId },
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({ vehicles });
  } catch (err) {
    next(err);
  }
};

// GET vehicle by id (only this owner)
exports.getVehicleById = async (req, res, next) => {
  try {
    if (req.role !== "owner") {
      return res.status(403).json({ message: "Only owners can access this" });
    }

    const { id } = req.params;

    const vehicle = await db.Vehicle.findOne({
      where: { id, ownerId: req.userId },
    });

    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

    return res.status(200).json({ vehicle });
  } catch (err) {
    next(err);
  }
};

// UPDATE vehicle
exports.updateVehicle = async (req, res, next) => {
  try {
    const { id } = req.params;

    const vehicle = await db.Vehicle.findOne({
      where: { id, ownerId: req.userId },
    });

    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

    const {
      title,
      brand,
      model,
      year,
      vehicleType,
      category,
      plateNumber,
      color,
      seats,
      fuelType,
      transmission,
      mileageKm,
      dailyRate,
      weeklyRate,
      driverOption,
      driverFeePerDay,
      city,
      pickupAddress,
      description,
      availabilityStatus,
      imageUrl,
      imageUrls,
      tags,
    } = req.body;

    const sanitizedImageUrls = Array.isArray(imageUrls)
      ? imageUrls
          .filter(Boolean)
          .map((u) => String(u).trim())
          .filter((u) => u.length > 0)
          .slice(0, 5)
      : null;

    const finalMainImage =
      (typeof imageUrl === "string" && imageUrl.trim()
        ? imageUrl.trim()
        : null) ||
      (sanitizedImageUrls && sanitizedImageUrls.length
        ? sanitizedImageUrls[0]
        : null) ||
      vehicle.imageUrl ||
      null;

    const updateData = {
      title,
      brand,
      model,
      year,
      vehicleType,
      category: category || null,
      plateNumber,
      color,
      seats,
      fuelType,
      transmission,
      mileageKm,
      dailyRate,
      weeklyRate,
      driverOption,
      driverFeePerDay,
      city,
      pickupAddress,
      description,
      availabilityStatus,
      imageUrl: finalMainImage,
      tags: sanitizeVehicleTags(tags),
    };

    if (sanitizedImageUrls) updateData.imageUrls = sanitizedImageUrls;

    await vehicle.update(updateData);

    return res.status(200).json({
      message: "Vehicle updated successfully",
      vehicle,
    });
  } catch (err) {
    next(err);
  }
};

// DELETE vehicle (only this owner)
exports.deleteVehicle = async (req, res, next) => {
  try {
    const vehicleId = req.params.id;

    const vehicle = await db.Vehicle.findOne({
      where: { id: vehicleId, ownerId: req.userId },
    });

    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

    await vehicle.destroy();

    return res.status(200).json({ message: "Vehicle deleted successfully" });
  } catch (err) {
    next(err);
  }
};

// Get bookings for vehicles owned by this owner
exports.getOwnerBookings = async (req, res, next) => {
  try {
    const bookings = await db.Booking.findAll({
      include: [
        {
          model: db.Vehicle,
          as: "vehicle",
          where: { ownerId: req.userId },
        },
        {
          model: db.User,
          as: "customer",
          attributes: ["id", "firstName", "lastName", "email", "phone"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({ bookings });
  } catch (err) {
    next(err);
  }
};

// Accept / Reject a pending booking
exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["accepted", "rejected"].includes(status)) {
      return res
        .status(400)
        .json({ message: "Status must be accepted or rejected" });
    }

    const booking = await db.Booking.findOne({
      where: { id },
      include: [{ model: db.Vehicle, as: "vehicle" }],
    });

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    // ensure booking belongs to this owner
    if (!booking.vehicle || booking.vehicle.ownerId !== req.userId) {
      return res.status(403).json({ message: "Access denied" });
    }

    // can only update pending bookings
    if (booking.status !== "pending") {
      return res
        .status(400)
        .json({ message: "Only pending bookings can be updated" });
    }

    await booking.update({ status });

    if (status === "accepted") {
      await createNotification({
        userId: booking.userId,
        title: "Booking Accepted",
        message: `Your booking #${booking.id} has been accepted by the owner.`,
        type: "booking_accepted",
        link: `/bookings/${booking.id}`,
      });
    }

    if (status === "rejected") {
      await createNotification({
        userId: booking.userId,
        title: "Booking Rejected",
        message: `Your booking #${booking.id} was rejected by the owner.`,
        type: "booking_rejected",
        link: `/bookings/${booking.id}`,
      });
    }

    return res.status(200).json({ message: "Booking updated", booking });
  } catch (err) {
    next(err);
  }
};

// Dashboard
exports.getOwnerDashboard = async (req, res, next) => {
  try {
    const ownerId = req.userId;

    const vehicles = await db.Vehicle.findAll({
      where: { ownerId },
      order: [["createdAt", "DESC"]],
    });

    const totalVehicles = vehicles.length;
    const availableVehicles = vehicles.filter(
      (v) => v.availabilityStatus === "available",
    ).length;
    const unavailableVehicles = vehicles.filter(
      (v) => v.availabilityStatus === "unavailable",
    ).length;

    const bookings = await db.Booking.findAll({
      include: [
        {
          model: db.Vehicle,
          as: "vehicle",
          where: { ownerId },
          required: true,
        },
        {
          model: db.User,
          as: "customer",
          attributes: ["id", "firstName", "lastName", "email", "phone"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    const totalBookings = bookings.length;
    const pendingBookings = bookings.filter(
      (b) => b.status === "pending",
    ).length;
    const acceptedBookings = bookings.filter(
      (b) => b.status === "accepted",
    ).length;
    const activeBookings = bookings.filter(
      (b) => b.status === "accepted",
    ).length;
    const completedTrips = bookings.filter(
      (b) => b.status === "completed",
    ).length;
    const cancelledBookings = bookings.filter(
      (b) => b.status === "cancelled",
    ).length;
    const rejectedBookings = bookings.filter(
      (b) => b.status === "rejected",
    ).length;

    const totalRevenue = bookings
      .filter((b) => b.paymentStatus === "paid")
      .reduce((sum, b) => sum + Number(b.grandTotal || 0), 0);

    const recentBookings = bookings.slice(0, 5).map((b) => ({
      id: b.id,
      startDate: b.startDate,
      endDate: b.endDate,
      status: b.status,
      paymentStatus: b.paymentStatus,
      grandTotal: b.grandTotal,
      createdAt: b.createdAt,
      vehicle: b.vehicle
        ? {
            id: b.vehicle.id,
            title: b.vehicle.title,
            imageUrl: b.vehicle.imageUrl,
            plateNumber: b.vehicle.plateNumber,
          }
        : null,
      customer: b.customer
        ? {
            id: b.customer.id,
            firstName: b.customer.firstName,
            lastName: b.customer.lastName,
            email: b.customer.email,
            phone: b.customer.phone,
          }
        : null,
    }));

    const recentVehicles = vehicles.slice(0, 5).map((v) => ({
      id: v.id,
      title: v.title,
      imageUrl: v.imageUrl,
      plateNumber: v.plateNumber,
      vehicleType: v.vehicleType,
      dailyRate: v.dailyRate,
      availabilityStatus: v.availabilityStatus,
      createdAt: v.createdAt,
    }));

    return res.status(200).json({
      stats: {
        totalVehicles,
        availableVehicles,
        unavailableVehicles,
        totalBookings,
        pendingBookings,
        acceptedBookings,
        activeBookings,
        completedTrips,
        cancelledBookings,
        rejectedBookings,
        totalRevenue,
      },
      recentBookings,
      recentVehicles,
    });
  } catch (err) {
    next(err);
  }
};

// Get owner profile
exports.getOwnerProfile = async (req, res, next) => {
  try {
    const owner = await db.User.findOne({
      where: {
        id: req.userId,
        role: "owner",
      },
      attributes: [
        "id",
        "firstName",
        "lastName",
        "email",
        "phone",
        "image",
        "role",
        "licenseNumber",
        "address",
        "status",
        "createdAt",
        "updatedAt",
      ],
    });

    if (!owner) {
      return res.status(404).json({ message: "Owner not found" });
    }

    return res.status(200).json({ owner });
  } catch (err) {
    next(err);
  }
};

// Update owner profile
exports.updateOwnerProfile = async (req, res, next) => {
  try {
    const owner = await db.User.findOne({
      where: {
        id: req.userId,
        role: "owner",
      },
    });

    if (!owner) {
      return res.status(404).json({ message: "Owner not found" });
    }

    const { firstName, lastName, email, phone, licenseNumber, address, image } =
      req.body;

    // Check email uniqueness if changed
    if (email && email !== owner.email) {
      const existingEmail = await db.User.findOne({
        where: { email },
      });

      if (existingEmail) {
        return res.status(400).json({ message: "Email already in use" });
      }
    }

    // Check license uniqueness if changed
    if (licenseNumber && licenseNumber !== owner.licenseNumber) {
      const existingLicense = await db.User.findOne({
        where: { licenseNumber },
      });

      if (existingLicense) {
        return res
          .status(400)
          .json({ message: "License number already in use" });
      }
    }

    await owner.update({
      firstName: firstName ?? owner.firstName,
      lastName: lastName ?? owner.lastName,
      email: email ?? owner.email,
      phone: phone ?? owner.phone,
      licenseNumber: licenseNumber ?? owner.licenseNumber,
      address: address ?? owner.address,
      image: image ?? owner.image,
    });

    return res.status(200).json({
      message: "Profile updated successfully",
      owner: {
        id: owner.id,
        firstName: owner.firstName,
        lastName: owner.lastName,
        email: owner.email,
        phone: owner.phone,
        image: owner.image,
        role: owner.role,
        licenseNumber: owner.licenseNumber,
        address: owner.address,
        status: owner.status,
        createdAt: owner.createdAt,
        updatedAt: owner.updatedAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

// Change owner password
exports.changeOwnerPassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        message:
          "Current password, new password, and confirm password are required",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "New password and confirm password do not match",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: "New password must be at least 6 characters",
      });
    }

    const owner = await db.User.findOne({
      where: {
        id: req.userId,
        role: "owner",
      },
    });

    if (!owner) {
      return res.status(404).json({ message: "Owner not found" });
    }

    const isMatch = await bcrypt.compare(currentPassword, owner.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    const sameAsOld = await bcrypt.compare(newPassword, owner.password);
    if (sameAsOld) {
      return res.status(400).json({
        message: "New password cannot be the same as current password",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await owner.update({
      password: hashedPassword,
    });

    return res.status(200).json({
      message: "Password changed successfully",
    });
  } catch (err) {
    next(err);
  }
};

// Get reviews for vehicles owned by this owner
exports.getOwnerReviews = async (req, res, next) => {
  try {
    const reviews = await db.Review.findAll({
      include: [
        {
          model: db.Vehicle,
          as: "vehicle",
          where: { ownerId: req.userId },
          attributes: ["id", "title", "imageUrl", "plateNumber"],
        },
        {
          model: db.User,
          as: "user",
          attributes: ["id", "firstName", "lastName", "email"],
        },
        {
          model: db.Booking,
          as: "booking",
          attributes: ["id", "startDate", "endDate", "status"],
        },
        {
          model: db.User,
          as: "moderator",
          attributes: ["id", "firstName", "lastName", "email"],
          required: false,
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    const totalReviews = reviews.length;

    const averageRating =
      totalReviews > 0
        ? Number(
            (
              reviews.reduce(
                (sum, review) => sum + Number(review.rating || 0),
                0,
              ) / totalReviews
            ).toFixed(1),
          )
        : 0;

    return res.status(200).json({
      totalReviews,
      averageRating,
      reviews,
    });
  } catch (err) {
    next(err);
  }
};
