import { Link, useLocation } from 'react-router-dom';
import { Menu, Dropdown } from 'semantic-ui-react'
import { Logo, Logout } from '../components';

const goalDropdownItem = [
    { text: 'My goals', path: 'my-goals' },
    { text: 'My progress today', path: 'progress' },
    { text: 'Create goal', path: 'create' },
    { text: 'Search goals', path: 'search' },
    { text: 'Leaderboard', path: 'leaderboard' }
];

const activityDropdownItem = [
    { text: 'My activities', path: 'my-activities' },
    { text: 'Create one-off activity', path: 'create-one-off' },
    { text: 'Create recurring activity', path: 'create-recurring' },
    { text: 'Search activities', path: 'search' }
];

const accountDropdownItem = [
    { text: 'Change password', path: 'change-password' },
    { text: 'Settings', path: 'settings' }
];

export default function UserNavbar({ username, uid }) {
    const { pathname } = useLocation();
    const profilePath = 'profile/' + uid;

    return (
        <Menu stackable size="huge" style={{ marginBottom: "0" }}>
            <Logo />
            <Menu.Item as={Link} to='/user' active={pathname === '/user'}>Home</Menu.Item>

            <Dropdown item text='Goals'>
                <Dropdown.Menu>
                    {
                        goalDropdownItem.map(({ text, path }) => {
                            const to = '/user/goal/' + path;
                            return <Dropdown.Item key={path} as={Link} active={pathname === to} to={to} content={text} />
                        })
                    }
                </Dropdown.Menu>
            </Dropdown>

            <Dropdown item text='Activities'>
                <Dropdown.Menu>
                    {
                        activityDropdownItem.map(({ text, path }) => {
                            const to = '/user/activity/' + path;
                            return <Dropdown.Item key={path} as={Link} active={pathname === to} to={to} content={text} />
                        })
                    }
                </Dropdown.Menu>
            </Dropdown>

            <Menu.Item as={Link} to='/user/chat' active={pathname === '/user/chat'}>Chat</Menu.Item>
            <Menu.Item as={Link} to='/user/group-chat' active={pathname === '/user/group-chat'}>Group Chat</Menu.Item>

            <Menu.Menu position='right'>
                <Dropdown item text={username} direction='left'>
                    <Dropdown.Menu>
                        <Dropdown.Item key={profilePath} as={Link} active={pathname === profilePath} to={profilePath} content='My profile' />
                        {
                            accountDropdownItem.map(({ text, path }) => {
                                const to = '/user/' + path;
                                return <Dropdown.Item key={path} as={Link} active={pathname === to} to={to} content={text} />
                            })
                        }
                        <Logout />
                    </Dropdown.Menu>
                </Dropdown>
            </Menu.Menu>
        </Menu>
    );
}