const db = require("../models");

exports.getMyNotifications = async (req, res, next) => {
  try {
    const notifications = await db.Notification.findAll({
      where: { userId: req.userId },
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({ notifications });
  } catch (err) {
    next(err);
  }
};

exports.markNotificationAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;

    const notification = await db.Notification.findOne({
      where: {
        id,
        userId: req.userId,
      },
    });

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    await notification.update({ isRead: true });

    return res.status(200).json({
      message: "Notification marked as read",
      notification,
    });
  } catch (err) {
    next(err);
  }
};

exports.markAllNotificationsAsRead = async (req, res, next) => {
  try {
    await db.Notification.update(
      { isRead: true },
      {
        where: {
          userId: req.userId,
          isRead: false,
        },
      },
    );

    return res.status(200).json({
      message: "All notifications marked as read",
    });
  } catch (err) {
    next(err);
  }
};

exports.getUnreadCount = async (req, res, next) => {
  try {
    const count = await db.Notification.count({
      where: {
        userId: req.userId,
        isRead: false,
      },
    });

    return res.status(200).json({ count });
  } catch (err) {
    next(err);
  }
};
