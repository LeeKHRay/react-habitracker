import { useState, useEffect } from 'react';
import { Header, Message, Table, Checkbox } from 'semantic-ui-react';
import { Spinner, CustomButton, DataTable } from '../../../components';
import { useGetGoalsQuery, useCompleteGoalMutation } from '../../../features';
import { useTitle } from '../../../hooks';
import dateFormat from "dateformat";

const headers = ['Goal Name', 'Description', 'Subtask', 'End Date', 'Start Time', 'End Time', 'Streak*', 'Complete'];

export default function GoalProgress() {
    useTitle("My Progress Today");
    const { data: goals, isLoading } = useGetGoalsQuery({ incomplete: true });
    const [completeGoal, { isLoading: isSavingCompletion }] = useCompleteGoalMutation();
    const [completion, setCompletion] = useState(null);
    const [message, setMessage] = useState("");

    useEffect(() => {
        if (goals) {
            setCompletion(goals.reduce((completion, { gid, completed }) => {
                completion[gid] = completed;
                return completion;
            }, {}))
        }
    }, [goals]);

    if (isLoading || !completion) {
        return <Spinner />
    }

    const handleChange = (gid) => {
        setCompletion({ ...completion, [gid]: !completion[gid] });
        setMessage("")
    };

    const saveCompletion = async () => {
        if (!isSavingCompletion) {
            try {
                const { msg } = await completeGoal(completion).unwrap();
                setMessage(msg);
            }
            catch ({ data }) {
                console.error(data);
            }
        }
    };

    const createTable = () => {
        return (
            <>
                <DataTable
                    data={goals}
                    headers={headers}
                    renderRow={({ gid, name, description, subtask, endDate, startTime, endTime, streaks }) => (
                        <Table.Row key={gid}>
                            <Table.Cell textAlign='left'>{name}</Table.Cell>
                            <Table.Cell textAlign='left'>{description || '-'}</Table.Cell>
                            <Table.Cell textAlign='left'>{subtask || '-'}</Table.Cell>
                            <Table.Cell>{dateFormat(endDate, "yyyy-mm-dd")}</Table.Cell>
                            <Table.Cell>{startTime || '-'}</Table.Cell>
                            <Table.Cell>{endTime || '-'}</Table.Cell>
                            <Table.Cell>{streaks}</Table.Cell>
                            <Table.Cell><Checkbox onChange={() => handleChange(gid)} checked={completion[gid]} /></Table.Cell>
                        </Table.Row>
                    )}
                    noContent={`You don't have any goals`}
                />
            </>
        );
    };

    return (
        <>
            <Header as='h1' textAlign='center'>My Progress Today</Header>
            {createTable()}
            <p style={{ textAlign: "center" }}><strong>* Remark: The streaks are updated at midnight every day.</strong></p>
            <CustomButton centered type="button" buttonText="Save Progress" onClick={saveCompletion}>Save Progress</CustomButton>
            {
                message && (
                    <div style={{ textAlign: 'center', marginTop: 5 }}>
                        <Message success compact content={message} />
                    </div>
                )
            }
        </>
    )
}