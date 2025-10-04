import { apiSlice } from '../app/api/apiSlice';

export const adminApiSlice = apiSlice.injectEndpoints({
    endpoints: builder => ({
        getReports: builder.query({
            query: type => "/admin/reports?type=" + type,
            providesTags: (result, error, type) => [{ type: "Reports", id: type }]
        }),
        dismissReport: builder.mutation({
            query: rid => ({
                url: "/admin/reports/" + rid,
                method: "PATCH",
                body: { dismissed: true }
            }),
            invalidatesTags: ({ type }) => [{ type: "Reports", id: type }]
        }),
        resolveReport: builder.mutation({
            query: (rid) => ({
                url: "/admin/reports/" + rid,
                method: "PATCH",
                body: { resolved: true }
            }),
            invalidatesTags: ({ type }) => [{ type: "Reports", id: type }]
        }),
        getAllUsers: builder.query({
            query: () => "/admin/users",
            providesTags: ['Users']
        }),
        getAllGoals: builder.query({
            query: () => "/admin/goals",
            providesTags: ['Goals']
        }),
        getAllActivities: builder.query({
            query: () => "/admin/activities",
            providesTags: ['Activities']
        }),
        deleteUser: builder.mutation({
            query: uid => ({
                url: "/admin/users/" + uid,
                method: "DELETE"
            }),
            invalidatesTags: ["Users"]
        }),
        deleteInappropriateGoal: builder.mutation({
            query: gid => ({
                url: "/admin/goals/" + gid,
                method: "DELETE"
            }),
            invalidatesTags: ['Goals', { type: "Reports", id: "goal" }]
        }),
        deleteInappropriateActivity: builder.mutation({
            query: aid => ({
                url: "/admin/activities/" + aid,
                method: "DELETE"
            }),
            invalidatesTags: ['Activities', { type: "Reports", id: "activity" }]
        })
    })
});

export const {
    useGetReportsQuery,
    useDismissReportMutation,
    useResolveReportMutation,
    useGetAllUsersQuery,
    useGetAllGoalsQuery,
    useGetAllActivitiesQuery,
    useDeleteUserMutation,
    useDeleteInappropriateGoalMutation,
    useDeleteInappropriateActivityMutation
} = adminApiSlice;
