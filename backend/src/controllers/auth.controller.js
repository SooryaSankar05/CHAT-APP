import { generateToken } from "../lib/utils.js";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import cloudinary from "../lib/cloudinary.js";

export const signup = async (req, res) => {
  const { fullName, email, password } = req.body;
  try {
    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // the unique index on email rejects duplicates, even two signups at once
    const newUser = await User.create({ fullName, email, password: hashedPassword });

    generateToken(newUser._id, res);

    res.status(201).json({
      _id: newUser._id,
      fullName: newUser.fullName,
      email: newUser.email,
      profilePic: newUser.profilePic,
    });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ message: "Email already exists" });
    console.log("Error in signup controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// shortcut: per-process counter, one server only; move to Redis if we run several
const MAX_FAILS = 10;
const LOCK_MS = 15 * 60 * 1000;
const failedLogins = new Map(); // "ip|email" -> { count, since }

export const login = async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const key = `${req.ip}|${email.trim().toLowerCase()}`;
  const now = Date.now();
  const entry = failedLogins.get(key);
  if (entry && now - entry.since > LOCK_MS) failedLogins.delete(key);
  else if (entry?.count >= MAX_FAILS) {
    return res.status(429).json({ message: "Too many failed attempts. Try again in 15 minutes." });
  }

  const fail = () => {
    const e = failedLogins.get(key) ?? { count: 0, since: now };
    e.count++;
    failedLogins.set(key, e);
    if (failedLogins.size > 10_000) {
      for (const [k, v] of failedLogins) if (now - v.since > LOCK_MS) failedLogins.delete(k);
    }
    return res.status(400).json({ message: "Invalid credentials" });
  };

  try {
    const user = await User.findOne({ email });
    if (!user) return fail();

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) return fail();

    failedLogins.delete(key);
    generateToken(user._id, res);

    res.status(200).json({
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      profilePic: user.profilePic,
    });
  } catch (error) {
    console.log("Error in login controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const logout = (req, res) => {
  res.cookie("jwt", "", { maxAge: 0 });
  res.status(200).json({ message: "Logged out successfully" });
};

export const updateProfile = async (req, res) => {
  try {
    const { profilePic } = req.body;
    const userId = req.user._id;

    if (!profilePic) {
      return res.status(400).json({ message: "Profile pic is required" });
    }

    const uploadResponse = await cloudinary.uploader.upload(profilePic);
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { profilePic: uploadResponse.secure_url },
      { new: true }
    ).select("-password");

    res.status(200).json(updatedUser);
  } catch (error) {
    console.log("error in update profile:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const checkAuth = (req, res) => res.status(200).json(req.user);
