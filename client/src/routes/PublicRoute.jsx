import { Outlet } from 'react-router-dom';
import { Navbar, Footer } from '../layout';

export default function PublicRoute() {
    return (
        <>
            <Navbar />
            <Outlet />
            <Footer />
        </>
    )
}
