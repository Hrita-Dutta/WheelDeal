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
      where: { vehicleId },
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
