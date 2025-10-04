import { useOutletContext } from "react-router-dom";
import { Form, Button } from 'semantic-ui-react';
import { CustomForm } from '../../../components';
import { useCreateGoalMutation } from '../../../features';
import { useTitle, useFormState } from '../../../hooks';
import dateFormat from "dateformat";

export default function CreateGoal() {
    useTitle("Create Goal");
    const { formData, setFormData, errors, setErrors, success, setSuccess, handleChange, resetForm } = useFormState({
        name: "", description: "", subtask: "", duration: '1', startTime: "", endTime: "", public: false
    });
    const { username } = useOutletContext();
    const [createGoal, { isLoading }] = useCreateGoalMutation();

    const recommendedDate = new Date();
    recommendedDate.setDate(recommendedDate.getDate() + 20); // starting from the day when the goal is created, so +20 days
    const date = dateFormat(recommendedDate, "yyyy mmm d");

    const handleSubmit = async () => {
        if (!isLoading) {
            try {
                const { msg } = await createGoal(formData).unwrap();
                setSuccess({ msg });
                resetForm();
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
        <CustomForm width="550px" title="Create Goal" buttonText="Create" onSubmit={handleSubmit} success={success} error={errors[0]}>
            <p>{username}, keep going and create a goal now! (ง •̀_•́)ง</p>
            <Form.Input
                id='name'
                name='name'
                label='Name'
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
                label={`Day(s) (Recommended: 21 days, until ${date})`}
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