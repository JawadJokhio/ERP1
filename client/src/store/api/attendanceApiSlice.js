import { apiSlice } from './apiSlice';

export const attendanceApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getTodayAttendance: builder.query({
      query: () => '/api/attendance/today',
      providesTags: ['Attendance'],
    }),
    getAttendanceStats: builder.query({
      query: () => '/api/attendance/stats',
      providesTags: ['Attendance'],
    }),
    checkIn: builder.mutation({
      query: (data) => ({
        url: '/api/attendance/check-in',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Attendance'],
    }),
    checkOut: builder.mutation({
      query: (data) => ({
        url: '/api/attendance/check-out',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Attendance'],
    }),
    startBreak: builder.mutation({
      query: () => ({
        url: '/api/attendance/break/start',
        method: 'POST',
      }),
      invalidatesTags: ['Attendance'],
    }),
    endBreak: builder.mutation({
      query: () => ({
        url: '/api/attendance/break/end',
        method: 'POST',
      }),
      invalidatesTags: ['Attendance'],
    }),
  }),
});

export const {
  useGetTodayAttendanceQuery,
  useGetAttendanceStatsQuery,
  useCheckInMutation,
  useCheckOutMutation,
  useStartBreakMutation,
  useEndBreakMutation,
} = attendanceApiSlice;
