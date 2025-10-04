import { apiSlice } from '../app/api/apiSlice';

export const activityApiSlice = apiSlice.injectEndpoints({
    endpoints: builder => ({
        getActivities: builder.query({
            query: query => {
                if (query) {
                    return `/users/activities?${Object.keys(query).map(key => `${key}=${query[key]}`).join('&')}`;
                }

                return "/users/activities";
            },
            providesTags: (result) => result ?
                [{ type: 'Activities', id: 'LIST' }, ...result.map(({ aid }) => ({ type: 'Activities', id: aid }))] :
                [{ type: 'Activities', id: 'LIST' }]
        }),
        getActivity: builder.query({
            query: aid => `/users/activities/${aid}`,
            providesTags: (result, error, aid) => [{ type: "Activities", id: aid }]
        }),
        createActivity: builder.mutation({
            query: ({ type, formData }) => ({
                url: `/users/activities/${type}`,
                method: "POST",
                body: formData
            }),
            invalidatesTags: [{ type: 'Activities', id: 'LIST' }]
        }),
        updateActivity: builder.mutation({
            query: ({ aid, formData }) => ({
                url: `/users/activities/${aid}`,
                method: "PUT",
                body: formData
            }),
            invalidatesTags: (result, error, { aid }) => [{ type: "Activities", id: aid }]
        }),
        deleteActivity: builder.mutation({
            query: aid => ({
                url: `/users/activities/${aid}`,
                method: "DELETE"
            }),
            invalidatesTags: (result, error, aid) => [{ type: "Activities", id: aid }]
        }),
        joinActivity: builder.mutation({
            query: aid => ({
                url: `/users/activities/${aid}/join`,
                method: "POST",
            }),
            invalidatesTags: (result, error, aid) => [{ type: "Activities", id: aid }, { type: 'Activities', id: 'LIST' }]
        }),
        quitActivity: builder.mutation({
            query: aid => ({
                url: `/users/activities/${aid}/join`,
                method: "DELETE",
            }),
            invalidatesTags: (result, error, aid) => [{ type: "Activities", id: aid }]
        }),
        reportActivity: builder.mutation({
            query: ({ aid, formData }) => ({
                url: `/users/activities/${aid}/report`,
                method: "POST",
                body: formData
            }),
            invalidatesTags: (result, error, { rid }) => [{ type: "Reports", id: rid }]
        })
    })
});

export const {
    useGetActivitiesQuery,
    useLazyGetActivitiesQuery,
    useGetActivityQuery,
    useLazyGetActivityQuery,
    useCreateActivityMutation,
    useUpdateActivityMutation,
    useDeleteActivityMutation,
    useJoinActivityMutation,
    useQuitActivityMutation,
    useReportActivityMutation
} = activityApiSlice;
