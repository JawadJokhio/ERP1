import { apiSlice } from './apiSlice';

export const profileApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMyProfile: builder.query({
      query: () => '/api/profile/me',
      providesTags: ['Profile'],
    }),
    submitInitialProfile: builder.mutation({
      query: (data) => ({
        url: '/api/profile/me/initial',
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Profile'],
    }),
    requestProfileUpdate: builder.mutation({
      query: (data) => ({
        url: '/api/profile/requests',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Profile'],
    }),
    getProfileRequests: builder.query({
      query: () => '/api/profile/requests',
      providesTags: ['ProfileRequest'],
    }),
    reviewProfileRequest: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/api/profile/requests/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['ProfileRequest', 'Profile'],
    }),
  }),
});

export const {
  useGetMyProfileQuery,
  useSubmitInitialProfileMutation,
  useRequestProfileUpdateMutation,
  useGetProfileRequestsQuery,
  useReviewProfileRequestMutation,
} = profileApiSlice;
