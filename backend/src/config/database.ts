import mongoose from 'mongoose';

export const connectDB = async (): Promise<void> => {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error('MONGODB_URI is not defined in environment variables');
    }

    await mongoose.connect(mongoUri);

    mongoose.connection.on('connected', () => {
      if (process.env.NODE_ENV === 'development') {
        // Only log in development
      }
    });

    mongoose.connection.on('error', (err) => {
      throw new Error(`MongoDB connection error: ${err}`);
    });

    mongoose.connection.on('disconnected', () => {
      if (process.env.NODE_ENV === 'development') {
        // Only log in development
      }
    });
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to connect to MongoDB: ${error.message}`);
    }
    throw error;
  }
};

export const disconnectDB = async (): Promise<void> => {
  try {
    await mongoose.connection.close();
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to disconnect from MongoDB: ${error.message}`);
    }
    throw error;
  }
};
