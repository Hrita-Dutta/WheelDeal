const router = require("express").Router();
const isAuth = require("../middlewares/isAuth");
const reviewController = require("../controllers/review.controller");

router.post("/", isAuth, reviewController.createReview);
router.patch("/:id/response", isAuth, reviewController.respondToReview);
router.get("/vehicle/:vehicleId", reviewController.getVehicleReviews);
router.get("/testimonials", reviewController.getHomepageTestimonials);

module.exports = router;
