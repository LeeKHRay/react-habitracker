import { apiSlice } from '../app/api/apiSlice';

export const userApiSlice = apiSlice.injectEndpoints({
    endpoints: builder => ({
        signup: builder.mutation({
            query: formData => ({
                url: "/users/signup",
                method: "POST",
                body: formData
            })
        }),
        forgotPassword: builder.mutation({
            query: formData => ({
                url: "/users/forgot-password",
                method: "POST",
                body: formData
            })
        }),
        verifyToken: builder.query({
            query: ({ uid, token }) => `/users/reset-password/${uid}/${token}`
        }),
        resetPassword: builder.mutation({
            query: ({ uid, token, formData }) => ({
                url: `/users/reset-password/${uid}/${token}`,
                method: "POST",
                body: formData
            })
        }),
        getUserProfile: builder.query({
            query: uid => "/users/" + uid,
            providesTags: ({ isSelfProfile }) => isSelfProfile ? [{ type: "Users", id: "Profile" }] : []
        }),
        updateUserProfile: builder.mutation({
            query: ({ uid, formData }) => {
                const fd = new FormData();
                for (const key in formData) {
                    fd.append(key, formData[key]);
                }

                return {
                    url: "/users/" + uid,
                    method: "PATCH",
                    body: fd
                }
            },
            invalidatesTags: ({ isSelfProfile }) => isSelfProfile ? [{ type: "Users", id: "Profile" }] : []
        }),
        getUserSettings: builder.query({
            query: () => `/users/settings`,
            providesTags: [{ type: "Users", id: "Settings" }]
        }),
        updateUserSettings: builder.mutation({
            query: formData => ({
                url: `/users/settings`,
                method: "PATCH",
                body: formData
            }),
            invalidatesTags: [{ type: "Users", id: "Settings" }]
        }),
        updatePassword: builder.mutation({
            query: formData => ({
                url: `/users/password`,
                method: "PATCH",
                body: formData
            })
        }),
        getUsersScore: builder.query({
            query: () => "/users/score"
        }),
    })
});

export const {
    useSignupMutation,
    useForgotPasswordMutation,
    useVerifyTokenQuery,
    useResetPasswordMutation,
    useGetUserProfileQuery,
    useLazyGetUserProfileQuery,
    useUpdateUserProfileMutation,
    useUpdatePasswordMutation,
    useLazyGetUserSettingsQuery,
    useUpdateUserSettingsMutation,
    useGetUsersScoreQuery
} = userApiSlice;
