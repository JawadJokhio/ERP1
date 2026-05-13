import { useEffect } from 'react';
import { io } from 'socket.io-client';
import { useDispatch } from 'react-redux';
import { attendanceApiSlice } from '../store/api/attendanceApiSlice';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const useSocket = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const socket = io(SOCKET_URL);

    socket.on('connect', () => {
      console.log('Connected to WebSocket');
    });

    socket.on('attendanceUpdate', (data) => {
      console.log('Attendance Update Received:', data);
      // Invalidate tags to refetch data
      dispatch(attendanceApiSlice.util.invalidateTags(['Attendance']));
    });

    return () => {
      socket.disconnect();
    };
  }, [dispatch]);
};
