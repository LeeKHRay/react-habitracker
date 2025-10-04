import { Icon } from 'semantic-ui-react'

export default function DeleteIcon({ deleted, dismissed, onClick }) {
    if (deleted) {
        return (
            <Icon name='check' size='large' color='green' />
        );
    }

    if (dismissed) {
        return (
            <span>-</span>
        );
    }

    return (
        <Icon link name='trash alternate outline' size='large' onClick={onClick} />
    )
}
