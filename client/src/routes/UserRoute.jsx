import { Navigate, Outlet } from 'react-router-dom';
import { Spinner } from '../components';
import { UserNavbar, Background } from '../layout';
import { useGetUserQuery } from '../features';
import WebSocketProvider from '../context/WebSocketProvider';

export default function UserRoute() {
    const { data, isLoading } = useGetUserQuery();

    if (isLoading) {
        return <Spinner dimmer />
    }

    const { auth, user } = data;
    if (auth) {
        if (user.role === "user") {
            return (
                <Background>
                    <WebSocketProvider username={user.username}>
                        <UserNavbar username={user.username} uid={user.uid} />
                        <Outlet context={{ username: user.username, uid: user.uid }} />
                    </WebSocketProvider>
                </Background>
            )
        }
        if (user.role === "admin") {
            return <Navigate to="/admin" replace={true} />
        }
    }

    return <Navigate to="/login" replace={true} />
}
