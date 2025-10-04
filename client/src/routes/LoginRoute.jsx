import { Navigate, Outlet } from 'react-router-dom';
import { Spinner } from '../components';
import { Navbar, Bubbles } from '../layout';
import { useGetUserQuery } from '../features'

export default function LoginRoute() {
    const { data, isLoading } = useGetUserQuery();

    if (isLoading) {
        return <Spinner dimmer />
    }

    const { auth, user } = data;
    if (auth) {
        if (user.role === "user") {
            return <Navigate to="/user" replace={true} />
        }
        else if (user.role === "admin") {
            return <Navigate to="/admin" replace={true} />
        }
    }

    return (
        <>
            <Navbar />
            <Bubbles />
            <Outlet />
        </>
    )
}
