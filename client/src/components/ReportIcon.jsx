import { Link } from 'react-router-dom'
import { Icon } from 'semantic-ui-react'

export default function ReportIcon({ to }) {
    return (
        <Link to={to}><Icon color='red' name='flag' /></Link>
    );
}


