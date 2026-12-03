import mongoose from "mongoose";
import colors from "colors";

let retryTimer = null;

const ConnectDb = async () => {
  try {
    const connect = await mongoose.connect(process.env.MONGO_URL, {
      serverSelectionTimeoutMS: 5000,
    });
    if (retryTimer) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
    console.log(
      `Connected to Mongodb database ${connect.connection.host}`.bgMagenta.white
    );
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
