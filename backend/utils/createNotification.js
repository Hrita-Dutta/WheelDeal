const db = require("../models");

const createNotification = async ({
  userId,
  title,
  message,
  type = "general",
}) => {
  if (!userId || !title || !message) return;

  await db.Notification.create({
    userId,
    title,
    message,
    type,
  });
};

module.exports = createNotification;
