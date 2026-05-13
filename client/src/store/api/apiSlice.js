import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { logout } from '../slices/authSlice';

const baseQuery = fetchBaseQuery({
  baseUrl: 'http://localhost:5000',
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth.token;
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  if (result?.error?.status === 401) {
    // Force logout on unauthorized
    api.dispatch(logout());
    window.location.href = '/login';
  }

  if (result?.error?.status === 403) {
    // Permission denied
    console.warn('Access Forbidden: You do not have permission to view this resource.');
  }
  return result;
};

export const apiSlice = createApi({
  baseQuery: baseQueryWithReauth,
  tagTypes: ['User', 'Attendance', 'Leave', 'Employee', 'Note', 'Profile', 'ProfileRequest'],
  endpoints: (builder) => ({}),
});
