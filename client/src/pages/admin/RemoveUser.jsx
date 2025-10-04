import { Header, Table, Icon } from 'semantic-ui-react'
import { Spinner, DataTable } from '../../components'
import { useGetAllUsersQuery, useDeleteUserMutation } from '../../features'
import { useTitle } from '../../hooks'

const headers = ['Username', 'First Name', 'Last Name', 'Email', 'Delete User'];

export default function RemoveUser() {
    useTitle("Remove User");
    const { data: users, isLoading } = useGetAllUsersQuery();
    const [deleteUser, { isLoading: isDeleting }] = useDeleteUserMutation();

    if (isLoading) {
        return <Spinner />
    }

    const handleDeleteUser = async aid => {
        if (!isDeleting) {
            await deleteUser(aid);
        }
    }

    return (
        <>
            <Header as='h1' textAlign='center'>User List</Header>
            <DataTable
                data={users}
                headers={headers}
                renderRow={({ uid, username, firstName, lastName, email }) => (
                    <Table.Row key={uid}>
                        <Table.Cell textAlign='left'>{username}</Table.Cell>
                        <Table.Cell textAlign='left'>{firstName || '-'}</Table.Cell>
                        <Table.Cell textAlign='left'>{lastName || '-'}</Table.Cell>
                        <Table.Cell textAlign='left'>{email}</Table.Cell>
                        <Table.Cell>
                            <Icon link name='trash alternate outline' size='large' onClick={() => handleDeleteUser(uid)} />
                        </Table.Cell>
                    </Table.Row>
                )}
                noContent='No Users'
                celled
            />
        </>
    )
}
