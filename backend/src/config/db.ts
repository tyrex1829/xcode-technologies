import mongoose from "mongoose";

export const connectDB = async (uri: string) => {
  if (!uri) {
    throw new Error("MongoDB connection string is required");
  }

  await mongoose.connect(uri);
};
