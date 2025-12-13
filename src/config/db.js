import mongoose from 'mongoose'

export const main = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URL);
    console.log("Connected to MongoDB successfully");
  } catch (error) {
    throw new Error("Failed to connect to MongoDB", error);
  }
}