
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import connectDB from "../config/database.js";
import User from "../models/User.js";

const seedUsers = async () => {
  try {
    await connectDB();

    const users = [
      {
        name: "Client One",
        email: "client1@gmail.com",
        password: "pass",
        role: "client",
      },
      {
        name: "Client Two",
        email: "client2@gmail.com",
        password: "pass",
        role: "client",
      },
      {
        name: "Technician One",
        email: "technicien1@gmail.com",
        password: "pass",
        role: "technicien",
        availability: false,
      },
      {
        name: "Technician Two",
        email: "technicien2@gmail.com",
        password: "pass",
        role: "technicien",
        availability: false,
      },
    ];

    for (const userData of users) {
      const existingUser = await User.findOne({
        email: userData.email,
      });

      if (existingUser) {
        console.log(`User already exists: ${userData.email}`);
        continue;
      }

      const hashedPassword = await bcrypt.hash(
        userData.password,
        10
      );

      await User.create({
        ...userData,
        password: hashedPassword,
      });

      console.log(`User created: ${userData.email}`);
    }

    console.log("Users seeding completed!");
  } catch (error) {
    console.error("Users seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedUsers();
