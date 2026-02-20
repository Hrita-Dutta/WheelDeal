require("dotenv").config();
const bcrypt = require("bcrypt");
const { User, sequelize } = require("./models");

async function seedAdmin() {
  try {
    await sequelize.sync();

    const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASS, 10);

    await User.create({
      firstName: "Admin",
      lastName: "User",
      email: process.env.ADMIN_MAIL,
      phone: "0000000000",
      password: hashedPassword,
      role: "admin",
      status: "active",
    });

    console.log("Admin seeded successfully");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding admin:", error);
    process.exit(1);
  }
}

seedAdmin();
