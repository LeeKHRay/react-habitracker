import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const apiSlice = createApi({
    reducerPath: "api",
    baseQuery: fetchBaseQuery({
        baseUrl: "http://localhost:3001", // request url starts with baseUrl
        credentials: 'include'
    }),
    tagTypes: ["Auth", "Users", "Goals", "Activities", "Reports"],
    endpoints: builder => ({})
});
