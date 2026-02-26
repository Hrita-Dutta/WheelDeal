module.exports = (req, res, next) => {
  if (req.role !== "owner") {
    return res.status(403).json({ message: "Access Denied" });
  }
  next();
};
