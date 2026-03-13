const router = require("express").Router();
const vehicleController = require("../controllers/vehicle.controller");

// Public list
router.get("/", vehicleController.getAllVehicles);

router.get("/cities", vehicleController.getPickupCities);

// Vehicle availability
router.get("/:id/availability", vehicleController.checkVehicleAvailability);

// Public detail
router.get("/:id", vehicleController.getVehicleByIdPublic);

module.exports = router;
