import { useParams, useOutletContext, Navigate } from 'react-router-dom';
import { Form } from 'semantic-ui-react';
import { CustomForm, Spinner } from '../../../components';
import { useGetGoalQuery, useReportGoalMutation } from '../../../features';
import { useTitle, useFormState } from '../../../hooks';
import dateFormat from "dateformat";

export default function ReportGoal() {
    useTitle("Report inappropriate Goal");
    const { gid } = useParams();
    const { username } = useOutletContext();
    const { formData, resetForm, errors, setErrors, success, setSuccess, handleChange } = useFormState({ reason: "" });

    const { data: goal, isLoading: isGoalLoading } = useGetGoalQuery(gid);
    const [reportGoal, { isLoading }] = useReportGoalMutation();

    if (isGoalLoading) {
        return <Spinner />
    }

    if (!goal || goal.owner.username === username) {
        return <Navigate to='/user' replace={true} /> // redirect if the goal is not found or is not created by other users
    }

    const handleSubmit = async () => {
        if (!isLoading) {
            try {
                const { msg } = await reportGoal({
                    gid, formData: {
                        ...formData,
                        itemName: goal.name,
                        owner: goal.owner.username
                    }
                }).unwrap();

                setSuccess({ msg });
                resetForm();
            }
            catch ({ data }) {
                console.error(data);
                if (data.errors) {
                    setErrors(data.errors);
                }
            }
        }
    };

    return (
        <CustomForm width="700px" title="Report Inappropriate Goal" buttonText="Report" onSubmit={handleSubmit} success={success} error={errors[0]}>
            <p>User: {goal.owner.username}</p>
            <p>Goal name: {goal.name}</p>
            <p>Description: {goal.description || '-'}</p>
            <p>Subtask: {goal.subtask || '-'}</p>
            <p>End date: {dateFormat(goal.endDate, "yyyy-mm-dd")}</p>
            <p>Start time: {goal.startTime || '-'}</p>
            <p>End time: {goal.endTime || '-'}</p>

            <Form.TextArea
                id='reason'
                name='reason'
                label='Reason'
                value={formData.reason}
                onChange={handleChange}
                rows={4}
                style={{ minHeight: 120 }}
                required
            />
        </CustomForm>
    );
}