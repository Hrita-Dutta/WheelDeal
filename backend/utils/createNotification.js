const db = require("../models");

const createNotification = async ({
  userId,
  title,
  message,
  type = "general",
  link = null,
}) => {
  if (!userId || !title || !message) return;

  await db.Notification.create({
    userId,
    title,
    message,
    type,
    link,
  });
};

module.exports = createNotification;
