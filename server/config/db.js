const mongoose = require('mongoose');

let cached = globalThis._vervegoodsMongoose;
if (!cached) {
  cached = globalThis._vervegoodsMongoose = { conn: null, promise: null };
}

/**
 * Connect to MongoDB using MONGODB_URI with connection caching
 * so both traditional Node servers and Vercel Serverless Functions work reliably.
 */
const connectDB = async (uri = process.env.MONGODB_URI) => {
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables.');
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  mongoose.set('strictQuery', true);

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 8000,
      })
      .then((conn) => {
        if (process.env.NODE_ENV !== 'test') {
          console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
        }
        return conn;
      })
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
};

module.exports = connectDB;
