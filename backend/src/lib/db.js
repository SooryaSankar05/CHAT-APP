import mongoose from "mongoose";

// Treat {"$regex": ...} etc. from request bodies as plain values; wrap our own selectors in mongoose.trusted()
mongoose.set("sanitizeFilter", true);

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.log("MongoDB connection error:", error);
    process.exit(1);
  }
};
