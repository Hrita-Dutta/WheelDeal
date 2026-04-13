const db = require("../models");
const { Op } = require("sequelize");

// Create review
exports.createReview = async (req, res, next) => {
  try {
    if (req.role !== "customer") {
      return res
        .status(403)
        .json({ message: "Only customers can submit reviews" });
    }

    const { bookingId, rating, comment } = req.body;

    if (!bookingId || !rating) {
      return res
        .status(400)
        .json({ message: "bookingId and rating are required" });
    }

    const numericRating = Number(rating);

    if (Number.isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
      return res
        .status(400)
        .json({ message: "Rating must be between 1 and 5" });
    }

    const booking = await db.Booking.findOne({
      where: {
        id: bookingId,
        userId: req.userId,
      },
      include: [
        {
          model: db.Vehicle,
          as: "vehicle",
        },
        {
          model: db.Review,
          as: "review",
        },
      ],
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status !== "completed") {
      return res.status(400).json({
        message: "You can review only completed bookings",
      });
    }

    if (booking.review) {
      return res.status(400).json({
        message: "You have already reviewed this booking",
      });
    }

    const review = await db.Review.create({
      rating: numericRating,
      comment: comment || "",
      moderationStatus: "visible",
      userId: req.userId,
      vehicleId: booking.vehicleId,
      bookingId: booking.id,
    });

    return res.status(201).json({
      message: "Review submitted successfully",
      review,
    });
  } catch (err) {
    next(err);
  }
};

// Get reviews by vehicle
exports.getVehicleReviews = async (req, res, next) => {
  try {
    const { vehicleId } = req.params;

    const reviews = await db.Review.findAll({
      where: { vehicleId, moderationStatus: "visible" },
      include: [
        {
          model: db.User,
          as: "user",
          attributes: ["id", "firstName", "lastName"],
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

// Homepage testimonials
exports.getHomepageTestimonials = async (req, res, next) => {
  try {
    const reviews = await db.Review.findAll({
      where: {
        moderationStatus: "visible",
        comment: {
          [Op.ne]: null,
        },
      },
      include: [
        {
          model: db.User,
          as: "user",
          attributes: ["id", "firstName", "lastName"],
        },
        {
          model: db.Vehicle,
          as: "vehicle",
          attributes: ["id", "title", "city"],
        },
      ],
      order: [["createdAt", "DESC"]],
      limit: 5,
    });

    const testimonials = reviews.filter(
      (review) => review.comment && String(review.comment).trim().length > 0,
    );

    return res.status(200).json({ testimonials });
  } catch (err) {
    next(err);
  }
};

exports.respondToReview = async (req, res, next) => {
  try {
    if (req.role !== "owner") {
      return res
        .status(403)
        .json({ message: "Only owners can respond to reviews" });
    }

    const reviewId = Number(req.params.id);
    const ownerResponse = String(req.body.ownerResponse || "").trim();

    if (!reviewId) {
      return res.status(400).json({ message: "Invalid review id" });
    }

    if (!ownerResponse) {
      return res.status(400).json({ message: "ownerResponse is required" });
    }

    if (ownerResponse.length > 1000) {
      return res.status(400).json({
        message: "Owner response must be 1000 characters or less",
      });
    }

    const review = await db.Review.findOne({
      where: { id: reviewId },
      include: [
        {
          model: db.Vehicle,
          as: "vehicle",
          where: { ownerId: req.userId },
          attributes: ["id", "title", "ownerId"],
        },
      ],
    });

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    review.ownerResponse = ownerResponse;
    review.ownerRespondedAt = new Date();
    await review.save();

    return res.status(200).json({
      message: review.moderationStatus === "hidden"
        ? "Owner response saved. This review is still hidden from public view."
        : "Owner response saved successfully",
      review,
    });
  } catch (err) {
    next(err);
  }
};

exports.getAllReviewsForAdmin = async (req, res, next) => {
  try {
    const reviews = await db.Review.findAll({
      include: [
        {
          model: db.Vehicle,
          as: "vehicle",
          attributes: ["id", "title", "imageUrl", "plateNumber", "ownerId"],
          include: [
            {
              model: db.User,
              as: "owner",
              attributes: ["id", "firstName", "lastName", "email"],
            },
          ],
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

    return res.status(200).json({ reviews });
  } catch (err) {
    next(err);
  }
};

exports.moderateReview = async (req, res, next) => {
  try {
    const reviewId = Number(req.params.id);
    const moderationStatus = String(req.body.moderationStatus || "")
      .trim()
      .toLowerCase();
    const moderationReason = String(req.body.moderationReason || "").trim();

    if (!reviewId) {
      return res.status(400).json({ message: "Invalid review id" });
    }

    if (!["visible", "hidden"].includes(moderationStatus)) {
      return res.status(400).json({
        message: "moderationStatus must be visible or hidden",
      });
    }

    const review = await db.Review.findByPk(reviewId);

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    review.moderationStatus = moderationStatus;
    review.moderationReason = moderationReason || null;
    review.moderatedAt = new Date();
    review.moderatedBy = req.userId;
    await review.save();

    const refreshedReview = await db.Review.findByPk(reviewId, {
      include: [
        {
          model: db.Vehicle,
          as: "vehicle",
          attributes: ["id", "title", "imageUrl", "plateNumber", "ownerId"],
          include: [
            {
              model: db.User,
              as: "owner",
              attributes: ["id", "firstName", "lastName", "email"],
            },
          ],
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
    });

    return res.status(200).json({
      message:
        moderationStatus === "hidden"
          ? "Review hidden successfully"
          : "Review restored successfully",
      review: refreshedReview,
    });
  } catch (err) {
    next(err);
  }
};
