import { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export function useSocket() {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    // Create socket connection
    socketRef.current = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      timeout: 10000,
    });

    socketRef.current.on('connect', () => {
      setConnected(true);
      console.log('Socket connected:', socketRef.current.id);
    });

    socketRef.current.on('disconnect', () => {
      setConnected(false);
      console.log('Socket disconnected');
    });

    socketRef.current.on('connect_error', (error) => {
      setConnected(false);
      console.error('Socket connection error:', error);
    });

    setSocket(socketRef.current);

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  const joinAdmin = () => {
    if (socketRef.current) {
      socketRef.current.emit('joinAdmin');
    }
  };

  const joinCitizen = () => {
    if (socketRef.current) {
      socketRef.current.emit('joinCitizen');
    }
  };

  const trackReport = (reportId) => {
    if (socketRef.current) {
      socketRef.current.emit('trackReport', reportId);
    }
  };

  const stopTrackingReport = (reportId) => {
    if (socketRef.current) {
      socketRef.current.emit('stopTrackingReport', reportId);
    }
  };

  const onReportCreated = (callback) => {
    if (socketRef.current) {
      socketRef.current.on('reportCreated', callback);
    }
  };

  const onReportStatusChanged = (callback) => {
    if (socketRef.current) {
      socketRef.current.on('reportStatusChanged', callback);
    }
  };

  const onReportDeleted = (callback) => {
    if (socketRef.current) {
      socketRef.current.on('reportDeleted', callback);
    }
  };

  const off = (event, callback) => {
    if (socketRef.current) {
      socketRef.current.off(event, callback);
    }
  };

  return {
    socket,
    connected,
    joinAdmin,
    joinCitizen,
    trackReport,
    stopTrackingReport,
    onReportCreated,
    onReportStatusChanged,
    onReportDeleted,
    off,
  };
} 