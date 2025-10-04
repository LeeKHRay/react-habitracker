import { useOutletContext } from 'react-router-dom';
import { Header, Table } from 'semantic-ui-react'
import { EditIcon, Spinner, ProfileLink, ActivityDetailsLink, DataTable } from '../../../components'
import { useGetActivitiesQuery } from '../../../features'
import { useTitle } from '../../../hooks'

const headers = ['Host', 'Activity Name', 'Type', 'Date and time', 'Day 1', 'Time 1', 'Day 2', 'Time 2', 'Day 3', 'Time 3', 'Edit'];

export default function MyActivities() {
    useTitle("My Activities");
    const { username } = useOutletContext();
    const { data: activities, isLoading } = useGetActivitiesQuery();

    if (isLoading) {
        return <Spinner />
    }

    return (
        <>
            <Header as='h1' textAlign='center'>My Activities</Header>
            <DataTable
                data={activities}
                headers={headers}
                renderRow={({ aid, uid, host, name, repetition, dateTime, dayTime }) => (
                    <Table.Row key={aid}>
                        <Table.Cell textAlign='left'>{host !== username ? <ProfileLink uid={uid} username={host} /> : host}</Table.Cell>
                        <Table.Cell textAlign='left'><ActivityDetailsLink aid={aid} name={name} /></Table.Cell>
                        <Table.Cell>{repetition === 0 ? 'One-off' : 'Recurring'}</Table.Cell>
                        <Table.Cell>{dateTime || '-'}</Table.Cell>
                        <Table.Cell>{dayTime?.[0]?.day || '-'}</Table.Cell>
                        <Table.Cell>{dayTime?.[0]?.time || '-'}</Table.Cell>
                        <Table.Cell>{dayTime?.[1]?.day || '-'}</Table.Cell>
                        <Table.Cell>{dayTime?.[1]?.time || '-'}</Table.Cell>
                        <Table.Cell>{dayTime?.[2]?.day || '-'}</Table.Cell>
                        <Table.Cell>{dayTime?.[2]?.time || '-'}</Table.Cell>
                        <Table.Cell>
                            {host !== username ? '-' : <EditIcon to={`/user/activity/${aid}/edit`} />}
                        </Table.Cell>
                    </Table.Row>
                )}
                noContent={`You don't have any activities`}
            />
        </>
    );
}