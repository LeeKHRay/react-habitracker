import { Link } from 'react-router-dom'

export default function ProfileLink({ uid, username }) {
    return (
        <Link to={`/user/profile/${uid}`}>{username}</Link>
    );
}
