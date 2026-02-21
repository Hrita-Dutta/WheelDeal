const { verifyAccessToken } = require("../services/token.service");

module.exports = (req, res, next) => {
  const authHeader = req.get("Authorization");

  if (!authHeader) {
    const error = new Error("Not authenticated.");
    error.statusCode = 401;
    return next(error);
  }

  const token = authHeader.split(" ")[1];

  let decodedToken;

  try {
    decodedToken = verifyAccessToken(token);
  } catch (err) {
    err.statusCode = 401;
    return next(err);
  }

  if (!decodedToken) {
    const error = new Error("Not authenticated.");
    error.statusCode = 401;
    return next(error);
  }

  // Attach user info to request
  req.userId = decodedToken.userId;
  req.email = decodedToken.email;
  req.role = decodedToken.role;
  req.status = decodedToken.status;

  // req.user = {
  //     userId: decodedToken.userId,
  //     email: decodedToken.email,
  //     accountType: decodedToken.accountType,
  //   };
  next();
};
