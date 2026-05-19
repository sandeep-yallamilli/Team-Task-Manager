import { io } from 'socket.io-client';

const socket = io('http://localhost:5001', {
  autoConnect: false,
});

export const connectSocket = () => {
  if (!socket.connected) {
    const token = localStorage.getItem('token');
    if (token) {
      socket.auth = { token };
    }
    socket.connect();
  }
};

export const joinUserRoom = (userId) => {
  if (socket.connected && userId) {
    socket.emit('joinUser', userId);
  }
};

export const disconnectSocket = () => {
  if (socket.connected) {
    socket.disconnect();
  }
};

export const joinProjectRoom = (projectId) => {
  if (socket.connected) {
    socket.emit('joinProject', projectId);
  }
};

export default socket;
