import { Header, Table } from 'semantic-ui-react'
import { Spinner, DeleteIcon, DismissIcon, ResolveIcon, DataTable } from '../../components'
import { useGetReportsQuery, useDeleteInappropriateGoalMutation } from '../../features'
import { useTitle } from '../../hooks'
import dateFormat from "dateformat"

const headers = ["Report Time", "Reporter", "Goal Owner", "Goal Name", "Reason", "Delete Goal", "Dismiss Report", "Resolve Report"];

export default function GoalReports() {
    useTitle("Goal Reports");
    const { data: reports, isLoading } = useGetReportsQuery("goal");
    const [deleteGoal, { isLoading: isDeleting }] = useDeleteInappropriateGoalMutation();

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
            <Header as='h1' textAlign='center'>Goal Reports</Header>
            <DataTable
                data={reports}
                headers={headers}
                renderRow={({ rid, reportTime, reporter, owner, itemID: gid, itemName, reason, deleted, dismissed, resolved }) => (
                    <Table.Row positive={resolved} key={rid}>
                        <Table.Cell>{dateFormat(reportTime, "yyyy-mm-dd HH:MM:ss")}</Table.Cell>
                        <Table.Cell textAlign='left'>{reporter}</Table.Cell>
                        <Table.Cell textAlign='left'>{owner}</Table.Cell>
                        <Table.Cell textAlign='left'>{itemName}</Table.Cell>
                        <Table.Cell textAlign='left'>{reason}</Table.Cell>
                        <Table.Cell>
                            <DeleteIcon deleted={deleted} dismissed={dismissed} onClick={() => handleDeleteGoal(gid)} />
                        </Table.Cell>
                        <Table.Cell>
                            <DismissIcon deleted={deleted} dismissed={dismissed} rid={rid} />
                        </Table.Cell>
                        <Table.Cell>
                            <ResolveIcon deleted={deleted} dismissed={dismissed} resolved={resolved} rid={rid} />
                        </Table.Cell>
                    </Table.Row>
                )}
                noContent={`No reports`}
                striped={false}
                celled
            />
        </>
    )
}
