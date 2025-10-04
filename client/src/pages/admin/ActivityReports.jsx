import { Header, Table } from 'semantic-ui-react'
import { DataTable, Spinner, DeleteIcon, DismissIcon, ResolveIcon } from '../../components'
import { useGetReportsQuery, useDeleteInappropriateActivityMutation } from '../../features'
import { useTitle } from '../../hooks'
import dateFormat from "dateformat"

const headers = ["Report Time", "Reporter", "Activity Host", "Activity Name", "Reason", "Delete Activity", "Dismiss Report", "Resolve Report"];

export default function ActivityReports() {
    useTitle("Activity Reports");
    const { data: reports, isLoading } = useGetReportsQuery("activity");
    const [deleteActivity, { isLoading: isDeleting }] = useDeleteInappropriateActivityMutation();

    if (isLoading) {
        return <Spinner />
    }

    const handleDeleteActivity = async gid => {
        if (!isDeleting) {
            await deleteActivity(gid);
        }
    };

    return (
        <>
            <Header as='h1' textAlign='center'>Activity Reports</Header>
            <DataTable
                data={reports}
                headers={headers}
                renderRow={({ rid, reportTime, reporter, owner, itemID: aid, itemName, reason, deleted, dismissed, resolved }) => {
                    <Table.Row positive={resolved} key={rid}>
                        <Table.Cell>{dateFormat(reportTime, "yyyy-mm-dd HH:MM:ss")}</Table.Cell>
                        <Table.Cell textAlign='left'>{reporter}</Table.Cell>
                        <Table.Cell textAlign='left'>{owner}</Table.Cell>
                        <Table.Cell textAlign='left'>{itemName}</Table.Cell>
                        <Table.Cell textAlign='left'>{reason}</Table.Cell>
                        <Table.Cell>
                            <DeleteIcon deleted={deleted} dismissed={dismissed} onClick={() => handleDeleteActivity(aid)} />
                        </Table.Cell>
                        <Table.Cell>
                            <DismissIcon deleted={deleted} dismissed={dismissed} rid={rid} />
                        </Table.Cell>
                        <Table.Cell>
                            <ResolveIcon deleted={deleted} dismissed={dismissed} resolved={resolved} rid={rid} />
                        </Table.Cell>
                    </Table.Row>
                }}
                noContent='No reports'
                striped={false}
                celled
            />
        </>
    )
}
