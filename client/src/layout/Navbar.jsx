import { Link, useLocation } from 'react-router-dom';
import { Menu } from 'semantic-ui-react'
import { Logo } from '../components';

export default function Navbar() {
    const location = useLocation();
    const pathname = location.pathname;

    return (
        <Menu color="green" attached="top" stackable size="huge">
            <Logo />
            <Menu.Item as={Link} to='/' active={pathname === '/'}>Home</Menu.Item>
            <Menu.Item as={Link} to='/about' active={pathname === '/about'}>About</Menu.Item>
            <Menu.Item as={Link} to='/functions' active={pathname === '/functions'}>Functions</Menu.Item>

            <Menu.Menu position='right'>
                <Menu.Item as={Link} to='/signup' active={pathname === '/signup'}>Register</Menu.Item>
                <Menu.Item as={Link} to='/login' active={pathname === '/login'}>Login</Menu.Item>
            </Menu.Menu>
        </Menu>
    );
}