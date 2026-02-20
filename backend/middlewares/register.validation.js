const { body } = require("express-validator");
const db = require("../models");

exports.registerValidation = [
  body("firstName").trim().notEmpty().withMessage("First name required"),

  body("lastName").trim().notEmpty().withMessage("Last name required"),

  body("email")
    .trim()
    .isEmail()
    .withMessage("Invalid email")
    .custom(async (value) => {
      const user = await db.User.findOne({ where: { email: value } });
      if (user) {
        throw new Error("E-mail address already exists!");
      }
      return true;
    }),

  body("phone").trim().notEmpty().withMessage("Phone number required"),

  body("password")
    .trim()
    .isLength({ min: 6 })
    .withMessage("Password required min 6 characters"),

  body("accountType")
    .isIn(["customer", "owner"])
    .withMessage("Account type required"),

  body("licenseNumber")
    .trim()
    .if(body("accountType").equals("owner"))
    .notEmpty()
    .withMessage("License required for owner")
    .custom(async (value, { req }) => {
      if (req.body.accountType === "owner") {
        const user = await db.User.findOne({
          where: { licenseNumber: value },
        });

        if (user) {
          throw new Error("License already exists!");
        }
      }
      return true;
    }),

  body("address")
    .if(body("accountType").equals("owner"))
    .notEmpty()
    .withMessage("Address required for owner"),
];
