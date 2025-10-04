import { useParams, useOutletContext, Navigate } from 'react-router-dom';
import { Form } from 'semantic-ui-react';
import { CustomForm, Spinner, ActivityDateTime } from '../../../components';
import { useGetActivityQuery, useReportActivityMutation } from '../../../features';
import { useTitle, useFormState } from '../../../hooks';

export default function ReportActivity() {
    useTitle("Report inappropriate Activity");
    const { aid } = useParams();
    const { username } = useOutletContext();
    const { formData, resetForm, errors, setErrors, success, setSuccess, handleChange } = useFormState({ reason: "" });

    const { data: activity, isLoading: isActivityLoading } = useGetActivityQuery(aid);
    const [reportActivity, { isLoading }] = useReportActivityMutation();

    if (isActivityLoading) {
        return <Spinner />
    }

    if (!activity || activity.host === username) {
        return <Navigate to='/user' replace={true} /> // redirect if the activity is not found or is not created by other users
    }

    const handleSubmit = async () => {
        if (!isLoading) {
            try {
                const { msg } = await reportActivity({
                    aid, formData: {
                        ...formData,
                        itemName: activity.name,
                        owner: activity.host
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
        <CustomForm width="700px" title="Report Inappropriate Activity" buttonText="Report" onSubmit={handleSubmit} success={success} error={errors[0]}>
            <p>Host: {activity.host}</p>
            <p>Activity name: {activity.name}</p>

            <ActivityDateTime activity={activity} />

            <p>Location: {activity.location}</p>
            <p>Remark on the date and time: {activity.dateTimeRemark || '-'}</p>
            <p>General remark: {activity.generalRemark || '-'}</p>

            <Form.Group widths='equal'>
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
            </Form.Group>
        </CustomForm>
    );
}