import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.URIMONGOSE);
    console.log("DB connected successfully");
  } catch (err) {
    console.log("Connection failed", err);
  }
};

export default connectDB;
