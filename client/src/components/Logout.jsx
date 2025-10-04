import { useLogoutMutation } from '../features';
import { Menu } from 'semantic-ui-react'

export default function Logout() {
    const [logout, { isLoading }] = useLogoutMutation();

    const handleClick = e => {
        e.preventDefault();
        if (!isLoading) {
            logout();
        }
    }

    return (
        <Menu.Item onClick={handleClick}>Logout</Menu.Item>
    );
}