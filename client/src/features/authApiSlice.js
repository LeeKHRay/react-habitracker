import { apiSlice } from '../app/api/apiSlice';

export const authApiSlice = apiSlice.injectEndpoints({
    endpoints: builder => ({
        getUser: builder.query({
            query: () => "/auth",
            providesTags: ["Auth"]
        }),
        login: builder.mutation({
            query: credentials => ({
                url: "/auth/login",
                method: "POST",
                body: credentials
            }),
            invalidatesTags: ["Auth"] // invalidate the cached data fetched by getUser
        }),
        adminLogin: builder.mutation({
            query: credentials => ({
                url: "/auth/admin-login",
                method: "POST",
                body: credentials
            }),
            invalidatesTags: ["Auth"]
        }),
        logout: builder.mutation({
            query: () => ({
                url: "/auth/logout",
                method: "POST"
            }),
            async onQueryStarted(arg, { dispatch, queryFulfilled }) {
                try {
                    await queryFulfilled;
                    dispatch(apiSlice.util.resetApiState());
                } catch (err) {
                    console.error(err)
                }
            },
            invalidatesTags: ["Auth"]
        })
    })
});

export const { useGetUserQuery, useLoginMutation, useAdminLoginMutation, useLogoutMutation } = authApiSlice;
