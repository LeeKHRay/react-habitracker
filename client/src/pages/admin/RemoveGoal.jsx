import { Header, Table, Icon } from 'semantic-ui-react'
import { DataTable, Spinner } from '../../components'
import { useGetAllGoalsQuery, useDeleteInappropriateGoalMutation } from '../../features'
import { useTitle } from '../../hooks'

const headers = ['Goal Owner', 'Goal Name', 'Description', 'Subtask', 'Delete Goal'];

export default function RemoveGoal() {
    useTitle("Remove Goal");
    const { data: goals, isLoading } = useGetAllGoalsQuery();
    const [deleteGoal, { isLoading: isDeleting }] = useDeleteInappropriateGoalMutation();

    if (isLoading) {
        return <Spinner />
    }

    const handleDeleteGoal = async gid => {
        if (!isDeleting) {
            await deleteGoal(gid);
        }
    }

    return (
        <>
            <Header as='h1' textAlign='center'>Goal List</Header>
            <DataTable
                data={goals}
                headers={headers}
                renderRow={({ gid, owner, name, description, subtask }) => (
                    <Table.Row key={gid}>
                        <Table.Cell textAlign='center'>{owner.username}</Table.Cell>
                        <Table.Cell>{name}</Table.Cell>
                        <Table.Cell>{description || '-'}</Table.Cell>
                        <Table.Cell>{subtask || '-'}</Table.Cell>
                        <Table.Cell textAlign='center'>
                            <Icon link name='trash alternate outline' size='large' onClick={() => handleDeleteGoal(gid)} />
                        </Table.Cell>
                    </Table.Row>
                )}
                noContent='No goals'
                textAlign='left'
                celled
            />
        </>
    );
}