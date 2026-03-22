const router = require("express").Router();
const isAuth = require("../middlewares/isAuth.js");
const notificationController = require("../controllers/notification.controller.js");

router.get("/", isAuth, notificationController.getMyNotifications);
router.patch(
  "/:id/read",
  isAuth,
  notificationController.markNotificationAsRead,
);
router.patch(
  "/read-all/all",
  isAuth,
  notificationController.markAllNotificationsAsRead,
);

router.get("/unread-count", isAuth, notificationController.getUnreadCount);

module.exports = router;
