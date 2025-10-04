import { Icon } from 'semantic-ui-react'
import { useResolveReportMutation } from '../features'

export default function ResolveIcon({ deleted, dismissed, resolved, rid }) {
    const [resolveReport, { isLoading }] = useResolveReportMutation();

    if (resolved) {
        return (
            <Icon name='check' size='large' color='green' />
        );
    }

    if (!deleted && !dismissed) {
        return (
            <span>-</span>
        );
    }

    const handleResolveReport = async () => {
        if (!isLoading) {
            await resolveReport(rid);
        }
    };

    return (
        <Icon link name='check circle' size='large' onClick={handleResolveReport} />
    );
}
