import { Header, Table, Icon } from 'semantic-ui-react'
import { DataTable, Spinner } from '../../components'
import { useGetAllActivitiesQuery, useDeleteInappropriateActivityMutation } from '../../features'
import { useTitle } from '../../hooks'

const headers = ['Activity Host', 'Activity Name', 'Location', 'Remark on date and time', 'General Remark', 'Delete Activity'];

export default function RemoveActivity() {
    useTitle("Remove Goal");
    const { data: activities, isLoading } = useGetAllActivitiesQuery();
    const [deleteActivity, { isLoading: isDeleting }] = useDeleteInappropriateActivityMutation();

    if (isLoading) {
        return <Spinner />
    }

    const handleDeleteActivity = async aid => {
        if (!isDeleting) {
            await deleteActivity(aid);
        }
    }

    return (
        <>
            <Header as='h1' textAlign='center'>Activity List</Header>
            <DataTable
                data={activities}
                headers={headers}
                renderRow={({ aid, host, name, location, dateTimeRemark, generalRemark }) => (
                    <Table.Row key={aid}>
                        <Table.Cell textAlign='center'>{host}</Table.Cell>
                        <Table.Cell>{name}</Table.Cell>
                        <Table.Cell>{location}</Table.Cell>
                        <Table.Cell>{dateTimeRemark || '-'}</Table.Cell>
                        <Table.Cell>{generalRemark || '-'}</Table.Cell>
                        <Table.Cell textAlign='center'>
                            <Icon link name='trash alternate outline' size='large' onClick={() => handleDeleteActivity(aid)} />
                        </Table.Cell>
                    </Table.Row>
                )}
                noContent={`No activities`}
                textAlign='left'
                celled
            />
        </>
    );
}
