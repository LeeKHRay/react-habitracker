import { Link, useLocation } from 'react-router-dom';
import { Menu, Dropdown } from 'semantic-ui-react';
import { Logo, Logout } from '../components';

const reportsDropdownItem = [
    { text: 'Goal Reports', path: 'goal' },
    { text: 'Activity Reports', path: 'activity' }
];

const removeMenuItem = [
    { text: 'Remove User', path: 'user' },
    { text: 'Remove Goal', path: 'goal' },
    { text: 'Remove Activity', path: 'activity' }
];

export default function AdminNavbar() {
    const { pathname } = useLocation();

    return (
        <Menu stackable size="huge" style={{ marginBottom: "0" }}>
            <Logo />
            <Menu.Item as={Link} to='/admin' active={pathname === '/admin'}>Home</Menu.Item>

            <Dropdown item text='Reports'>
                <Dropdown.Menu>
                    {
                        reportsDropdownItem.map(({ text, path }) => {
                            const to = '/admin/reports/' + path;
                            return <Dropdown.Item key={path} as={Link} active={pathname === to} to={to} content={text} />
                        })
                    }
                </Dropdown.Menu>
            </Dropdown>

            {
                removeMenuItem.map(({ text, path }) => {
                    const to = '/admin/remove/' + path;
                    return <Menu.Item key={path} as={Link} to={to} active={pathname === to}>{text}</Menu.Item>
                })
            }

            <Menu.Menu position='right'>
                <Menu.Item as={Logout} to='/login' />
            </Menu.Menu>
        </Menu>
    );
}