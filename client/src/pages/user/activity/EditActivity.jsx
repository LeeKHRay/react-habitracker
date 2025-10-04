import { useEffect } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import { Form } from 'semantic-ui-react';
import { CustomForm, CustomButton, Spinner, ActivityDateTime } from '../../../components';
import { useLazyGetActivityQuery, useUpdateActivityMutation, useDeleteActivityMutation } from '../../../features';
import { useTitle, useFormState } from '../../../hooks';

export default function EditActivity() {
    useTitle("Edit Activity");
    const { aid } = useParams();
    const { username } = useOutletContext();
    const navigate = useNavigate()
    const { formData, setFormData, errors, setErrors, success, setSuccess, handleChange } = useFormState(null);

    const [GetActivity] = useLazyGetActivityQuery(aid);
    const [updateActivity, { isLoading: isUpdating }] = useUpdateActivityMutation();
    const [deleteActivity, { isLoading: isDeleting }] = useDeleteActivityMutation();

    useEffect(() => {
        const fetchGoal = async () => {
            try {
                const { members, ...activity } = await GetActivity(aid, true).unwrap();
                if (activity?.host !== username) { // redirect if the goal is not found or is not created by the user
                    return navigate('/user/activity/my-activities', { replace: true });
                }

                setFormData(activity);
            }
            catch (err) {
                console.error(err);
            }
        }

        fetchGoal();
    }, [GetActivity, aid, navigate, setFormData, username]);

    const toggleOpen = () => setFormData(formData => ({ ...formData, open: !formData.open }));

    const handleClick = async () => {
        if (!isDeleting) {
            try {
                await deleteActivity(aid).unwrap();
                navigate("/user/activity/my-activities");
            }
            catch ({ data }) {
                if (data.errors) {
                    setErrors(data.errors);
                }
            }
        }
    };

    const handleSubmit = async () => {
        if (!isUpdating) {
            try {
                const { msg } = await updateActivity({ aid, formData }).unwrap();
                setSuccess({ msg });
            }
            catch ({ data }) {
                if (data.errors) {
                    setErrors(data.errors);
                }
            }
        }
    };

    if (!formData) {
        return <Spinner />
    }

    return (
        <CustomForm width="630px" title="Edit Activity" buttonText="Save" noButton success={success} error={errors[0]}>
            <Form.Group widths='equal'>
                <Form.Input
                    id='name'
                    name='name'
                    label='Activity name'
                    placeholder='Name of the activity'
                    value={formData.name}
                    onChange={handleChange}
                    required
                />
            </Form.Group>

            <ActivityDateTime activity={formData} />
            <p>Location: {formData.location}</p>

            <Form.Input
                id='dateTimeRemark'
                name='dateTimeRemark'
                label='Remark on date and time (Optional)'
                placeholder='Date/time remark of the activity'
                value={formData.dateTimeRemark}
                onChange={handleChange}
            />
            <Form.Input
                id='generalRemark'
                name='generalRemark'
                label='General Remark (Optional)'
                placeholder='General remark of the activity'
                value={formData.generalRemark}
                onChange={handleChange}
            />

            <Form.Group inline>
                <Form.Checkbox id="open" name="open" onChange={toggleOpen} checked={!formData.open} />
                <label htmlFor="open">Close this activity</label>
            </Form.Group>

            <CustomButton type="button" buttonText="Save" color='blue' onClick={handleSubmit} />
            {!formData.open && <CustomButton spaced type="button" buttonText="Delete this activity" color='blue' onClick={handleClick} />}
        </CustomForm>
    );
}