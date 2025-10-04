import { Header, Table, Icon } from 'semantic-ui-react'
import { DataTable, EditIcon, Spinner } from '../../../components'
import { useGetGoalsQuery, useDeleteGoalMutation } from '../../../features'
import { useTitle } from '../../../hooks'
import dateFormat from "dateformat"

const headers = ['Goal Name', 'Description', 'Subtask', 'End Date', 'Start Time', 'End Time', 'Visible by other users', 'Edit', 'Delete'];

export default function MyGoals() {
    useTitle("My Goals");
    const { data: goals, isLoading } = useGetGoalsQuery();
    const [deleteGoal, { isLoading: isDeleting }] = useDeleteGoalMutation();

    if (isLoading) {
        return <Spinner />
    }

    const handleDeleteGoal = async gid => {
        if (!isDeleting) {
            await deleteGoal(gid);
        }
    };

    return (
        <>
            <Header as='h1' textAlign='center'>My Goals</Header>
            <DataTable
                data={goals}
                headers={headers}
                renderRow={({ gid, name, description, subtask, endDate, startTime, endTime, public: visible }) => (
                    <Table.Row key={gid}>
                        <Table.Cell textAlign='left'>{name}</Table.Cell>
                        <Table.Cell textAlign='left'>{description || '-'}</Table.Cell>
                        <Table.Cell textAlign='left'>{subtask || '-'}</Table.Cell>
                        <Table.Cell>{dateFormat(endDate, "yyyy-mm-dd")}</Table.Cell>
                        <Table.Cell>{startTime || '-'}</Table.Cell>
                        <Table.Cell>{endTime || '-'}</Table.Cell>
                        <Table.Cell>{visible ? 'Yes' : 'No'}</Table.Cell>
                        <Table.Cell><EditIcon to={`/user/goal/${gid}/edit`} canClick={!isDeleting} /></Table.Cell>
                        <Table.Cell><Icon link name='trash alternate' onClick={() => handleDeleteGoal(gid)} /></Table.Cell>
                    </Table.Row>
                )}
                noContent={`You don't have any goals`}
            />
        </>
    );
}