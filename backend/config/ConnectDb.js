import mongoose from "mongoose";
import colors from "colors";

const DEFAULT_LOCAL_MONGO_URL = "mongodb://127.0.0.1:27017/test";
let retryTimer = null;

/**
 * Builds ordered unique MongoDB connection targets (primary MONGO_URL first, then MONGO_ATLAS_URL fallback).
 */
const getMongoTargets = () => {
  const candidates = [
    { label: "Local MongoDB", uri: process.env.MONGO_URL },
    { label: "MongoDB Atlas", uri: process.env.MONGO_ATLAS_URL },
  ];

  const seen = new Set();
  const targets = [];

  for (const candidate of candidates) {
    const uri = candidate.uri?.trim();
    if (!uri || seen.has(uri)) continue;
    seen.add(uri);
    const isLocal = uri.includes("127.0.0.1") || uri.includes("localhost");
    targets.push({
      label: candidate.label,
      uri,
      timeoutMs: isLocal ? 2500 : 10000,
    });
  }

  if (targets.length === 0) {
    targets.push({
      label: "Local MongoDB",
      uri: DEFAULT_LOCAL_MONGO_URL,
      timeoutMs: 2500,
    });
  }

  return targets;
};

/**
 * Attempts to connect to MongoDB targets in order, falling back to the next URI if one fails.
 */
export const connectMongoWithFallback = async () => {
  const targets = getMongoTargets();
  let lastError = null;

  for (let i = 0; i < targets.length; i++) {
    const { label, uri, timeoutMs } = targets[i];
    try {
      const connect = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: timeoutMs,
      });
      console.log(
        `Connected to Mongodb database (${label}: ${connect.connection.host})`.bgMagenta.white
      );
      return connect;
    } catch (error) {
      lastError = error;
      const hasNext = i < targets.length - 1;
      if (hasNext) {
        console.log(
          `${label} unavailable (${error.message || error}). Falling back to ${targets[i + 1].label}...`.yellow
        );
      }
    }
  }

  throw lastError;
};

/**
 * Connects the backend server to MongoDB with automatic fallback and 5s retry loop on total failure.
 */
const ConnectDb = async () => {
  try {
    await connectMongoWithFallback();
    if (retryTimer) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
  } catch (error) {
    console.log(
      `Error in Mongodb ${error.message || error}. Retrying in 5s...`.bgRed.white
    );
    if (!retryTimer) {
      retryTimer = setTimeout(() => {
        retryTimer = null;
        ConnectDb();
      }, 5000);
    }
  }
};

export default ConnectDb;
