import { Icon } from 'semantic-ui-react'
import { useDismissReportMutation } from '../features'

export default function DismissIcon({ deleted, dismissed, rid }) {
    const [dismissReport, { isLoading }] = useDismissReportMutation();

    if (dismissed) {
        return (
            <Icon name='check' size='large' color='green' />
        );
    }

    if (deleted) {
        return '-';
    }

    const handleDismissReport = async () => {
        if (!isLoading) {
            await dismissReport(rid);
        }
    };

    return (
        <Icon link name='close' size='large' onClick={() => handleDismissReport(rid)} />
    );
}
