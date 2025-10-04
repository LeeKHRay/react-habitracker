import { Form } from 'semantic-ui-react'
import { CustomForm } from '../../components';
import { useUpdatePasswordMutation } from '../../features'
import { useTitle, useFormState } from '../../hooks'

export default function Profile() {
    useTitle("Change Password");
    const { formData, success, setSuccess, errors, setErrors, handleChange, resetForm } = useFormState({
        password: "", newPassword: "", confirmPassword: ""
    });
    const [updatePassword, { isLoading: isUpdating }] = useUpdatePasswordMutation();

    const handleSubmit = async () => {
        if (!isUpdating) {
            try {
                const { msg } = await updatePassword(formData).unwrap();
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

    return (
        <CustomForm width="630px" title="Change Password" buttonText="Save" onSubmit={handleSubmit} success={success} error={errors[0]}>
            <p>Personalize services according to your needs</p>
            <Form.Input
                type='password'
                id="password"
                name="password"
                label="Current Password"
                value={formData.password}
                onChange={handleChange}
            />
            <Form.Input
                type='password'
                id="newPassword"
                name="newPassword"
                label="New Password"
                value={formData.newPassword}
                onChange={handleChange}
            />
            <Form.Input
                type='password'
                id="confirmPassword"
                name="confirmPassword"
                label="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
            />
        </CustomForm>
    );
}
