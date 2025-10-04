import { Link } from 'react-router-dom'
import { Icon } from 'semantic-ui-react'

export default function EditIcon({ to, canClick = true }) {
    return (
        canClick ? (
            <Link to={to}><Icon name='edit' color='black' /></Link>
        ) : (
            <Icon name='edit' color='black' />
        )
    );
}


