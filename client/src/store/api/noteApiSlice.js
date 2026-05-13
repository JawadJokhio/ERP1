import { apiSlice } from './apiSlice';

export const noteApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getNotes: builder.query({
      query: () => '/api/notes',
      providesTags: ['Note'],
    }),
    createNote: builder.mutation({
      query: (data) => ({
        url: '/api/notes',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Note'],
    }),
  }),
});

export const { useGetNotesQuery, useCreateNoteMutation } = noteApiSlice;
