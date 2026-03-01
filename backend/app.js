require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./models");
const mainRoute = require("./routes/main.routes.js");
const cookieParser = require("cookie-parser");

// const sequelize = require("sequelize");

const app = express();

app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(cookieParser());

// All routes here
app.use("/api", mainRoute);

// Error route
app.use((error, req, res, next) => {
  const status = error.statusCode || 500;
  const message = error.message || "Something went wrong";
  res.status(status).json({
    message: message,
  });
});

// Server
PORT = process.env.PORT || 8080;
db.sequelize
  // .sync({ force: true })
  .sync({ alter: true })
  // .then(() => sessionStore.sync())
  .then(() => {
    console.log("Database Synced");
    app.listen(PORT, () => {
      console.log("Server running on http://localhost:", PORT);
    });
  })
  .catch((err) => console.log(err));
