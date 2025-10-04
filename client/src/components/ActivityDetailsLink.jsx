import { Link } from 'react-router-dom'

export default function ActivityDetailsLink({ aid, name }) {
    return (
        <Link to={`/user/activity/${aid}`}>{name}</Link>
    );
}
