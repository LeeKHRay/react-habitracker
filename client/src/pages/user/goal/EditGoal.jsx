import { useState, useEffect } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { Form, Button } from 'semantic-ui-react';
import { CustomForm, Spinner } from '../../../components';
import { useLazyGetGoalQuery, useUpdateGoalMutation } from '../../../features';
import { useTitle, useFormState } from '../../../hooks';
import dateFormat from "dateformat";

export default function EditGoal() {
    useTitle("Edit Goal");
    const { gid } = useParams();
    const { username } = useOutletContext();
    const navigate = useNavigate()
    const { formData, setFormData, errors, setErrors, success, setSuccess, handleChange } = useFormState(null);
    const [curEndDate, setCurEndDate] = useState();

    const [GetGoal] = useLazyGetGoalQuery(gid);
    const [updateGoal, { isLoading }] = useUpdateGoalMutation();

    useEffect(() => {
        const fetchGoal = async () => {
            try {
                const goal = await GetGoal(gid, true).unwrap();
                if (goal?.owner.username !== username) { // redirect if the goal is not found or is not created by the user
                    return navigate('/user/goal/my-goals', { replace: true });
                }

                const { endDate, owner, ...fd } = goal;
                const days = Math.ceil((new Date(endDate) - new Date()) / 1000 / 24 / 60 / 60) + 1;
                fd.duration = days;

                setCurEndDate({ date: dateFormat(endDate, "yyyy-mm-dd"), days });
                setFormData(fd);
            }
            catch (err) {
                console.error(err);
            }
        }

        fetchGoal();
    }, [GetGoal, gid, navigate, setFormData, username]);

    if (!formData) {
        return <Spinner />
    }

    const handleSubmit = async () => {
        if (!isLoading) {
            try {
                const { msg, ...endDate } = await updateGoal({ gid, formData }).unwrap();
                setSuccess({ msg });
                setCurEndDate(endDate);
            }
            catch ({ data }) {
                if (data.errors) {
                    setErrors(data.errors);
                }
            }
        }
    };

    const resetTime = () => setFormData(formData => ({ ...formData, startTime: "", endTime: "" }));

    return (
        <CustomForm width="630px" title="Edit Goal" buttonText="Save" onSubmit={handleSubmit} success={success} error={errors[0]}>
            <Form.Input
                id='name'
                name='name'
                label='Goal name'
                placeholder='Name of the goal'
                value={formData.name}
                onChange={handleChange}
                required
            />
            <Form.Input
                id='description'
                name='description'
                label='Description (Optional)'
                placeholder='Description of the goal'
                value={formData.description}
                onChange={handleChange}
            />
            <Form.Input
                id='subtask'
                name='subtask'
                label='Subtask (Optional)'
                placeholder='Subtask of the goal'
                value={formData.subtask}
                onChange={handleChange}
            />
            <Form.Input
                type="number"
                id='duration'
                name='duration'
                label={`Day(s) (Current end date: ${curEndDate.date})`}
                min="1"
                value={formData.duration}
                onChange={handleChange}
                style={{ width: "20%" }}
                required
            />

            <Form.Field style={{ marginBottom: 0 }}>
                <label>Time (Optional)</label>
            </Form.Field>
            <Form.Group inline>
                <Form.Input
                    type="time"
                    id='startTime'
                    name='startTime'
                    label="from"
                    value={formData.startTime}
                    onChange={handleChange}
                />
                <Form.Input
                    type="time"
                    id='endTime'
                    name='endTime'
                    label="to"
                    value={formData.endTime}
                    onChange={handleChange}
                />
                <Button type='button' icon="redo" color='green' onClick={resetTime} />
            </Form.Group>

            <Form.Group inline>
                <Form.Checkbox id="public" name="public" onChange={handleChange} checked={formData.public} />
                <label htmlFor="public">Allow other users to see this goal</label>
            </Form.Group>
        </CustomForm>
    );
}