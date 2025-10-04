import { apiSlice } from '../app/api/apiSlice';

export const goalApiSlice = apiSlice.injectEndpoints({
    endpoints: builder => ({
        getGoals: builder.query({
            query: query => {
                if (query) {
                    return `/users/goals?${Object.keys(query).map(key => `${key}=${query[key]}`).join('&')}`;
                }

                return "/users/goals";
            },
            providesTags: (result) =>
                result ?
                    [{ type: 'Goals', id: 'LIST' }, ...result.map(({ gid }) => ({ type: 'Goals', id: gid }))] :
                    [{ type: 'Goals', id: 'LIST' }],
        }),
        getGoal: builder.query({
            query: gid => `/users/goals/${gid}`,
            providesTags: (result, error, gid) => [{ type: "Goals", id: gid }]
        }),
        createGoal: builder.mutation({
            query: formData => ({
                url: "/users/goals",
                method: "POST",
                body: formData
            }),
            invalidatesTags: [{ type: 'Goals', id: 'LIST' }]
        }),
        updateGoal: builder.mutation({
            query: ({ gid, formData }) => ({
                url: `/users/goals/${gid}`,
                method: "PUT",
                body: formData
            }),
            invalidatesTags: (result, error, { gid }) => [{ type: "Goals", id: gid }]
        }),
        deleteGoal: builder.mutation({
            query: gid => ({
                url: `/users/goals/${gid}`,
                method: "DELETE"
            }),
            invalidatesTags: (result, error, gid) => [{ type: "Goals", id: gid }]
        }),
        completeGoal: builder.mutation({
            query: (completion) => ({
                url: '/users/goals',
                method: "PATCH",
                body: Object.keys(completion).filter(key => completion[key])
            }),
            invalidatesTags: (result, error, { gid }) => [{ type: "Goals", id: gid }]
        }),
        reportGoal: builder.mutation({
            query: ({ gid, formData }) => ({
                url: `/users/goals/${gid}/report`,
                method: "POST",
                body: formData
            }),
            invalidatesTags: (result, error, { gid }) => [{ type: "Goals", id: gid }]
        })
    })
});

export const {
    useGetGoalsQuery,
    useLazyGetGoalsQuery,
    useGetGoalQuery,
    useLazyGetGoalQuery,
    useCreateGoalMutation,
    useUpdateGoalMutation,
    useDeleteGoalMutation,
    useCompleteGoalMutation,
    useReportGoalMutation
} = goalApiSlice;
