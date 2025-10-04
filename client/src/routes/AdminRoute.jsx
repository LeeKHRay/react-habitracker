import { Navigate, Outlet } from 'react-router-dom';
import { Spinner } from '../components';
import { AdminNavbar, Background } from '../layout';
import { useGetUserQuery } from '../features';

export default function AdminRoute() {
    const { data, isLoading } = useGetUserQuery();

    if (isLoading) {
        return <Spinner dimmer />
    }

    const { auth, user } = data;
    if (auth) {
        if (user.role === "user") {
            return <Navigate to="/user" replace={true} />
        }
        if (user.role === "admin") {
            return (
                <Background>
                    <AdminNavbar />
                    <Outlet />
                </Background>
            );
        }
    }

    return <Navigate to="/login" replace={true} />
}
