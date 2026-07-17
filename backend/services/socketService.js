const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

let io = null;

const initializeSocket = (httpServer, options = {}) => {
  const corsOrigin = options.corsOrigin || process.env.CLIENT_URL || '*';

  io = new Server(httpServer, {
    cors: {
      origin: corsOrigin,
      methods: ['GET', 'POST'],
    },
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch (error) {
      next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`);
    console.log(`Socket connected: user ${socket.userId}`);

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: user ${socket.userId}`);
    });
  });

  return io;
};

const emitToUser = (userId, event, data) => {
  if (!io) {
    console.warn('Socket.IO not initialized — skipping emit');
    return false;
  }

  io.to(`user:${userId}`).emit(event, data);
  return true;
};

const getIO = () => io;

module.exports = {
  initializeSocket,
  emitToUser,
  getIO,
};
