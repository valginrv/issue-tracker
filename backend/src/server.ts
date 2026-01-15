import dotenv from 'dotenv';
import { Server } from 'http';
import { createApp } from './app';
import { connectDB, disconnectDB } from './config/database';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 5000;
let server: Server;

const startServer = async (): Promise<void> => {
  try {
    // Connect to database
    await connectDB();

    // Create Express app
    const app = createApp();

    // Start server
    server = app.listen(PORT, () => {
      if (process.env.NODE_ENV === 'development') {
        // Development mode logging
      }
    });
  } catch (error) {
    if (error instanceof Error) {
      process.exit(1);
    }
  }
};

// Graceful shutdown
const gracefulShutdown = async (_signal: string): Promise<void> => {
  if (process.env.NODE_ENV === 'development') {
    // Development mode logging
  }

  if (server) {
    server.close(async () => {
      try {
        await disconnectDB();
        process.exit(0);
      } catch (error) {
        process.exit(1);
      }
    });
  }
};

// Handle shutdown signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason: Error) => {
  throw reason;
});

// Handle uncaught exceptions
process.on('uncaughtException', (_error: Error) => {
  process.exit(1);
});

// Start the server
startServer();
