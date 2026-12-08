import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("mogoDB connected successfully");
  } catch (error) {
    console.log("mogoDB connection failed", error.message);
    process.exit(1);
  }
};

export default connectDB;
