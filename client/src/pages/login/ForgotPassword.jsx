import { Form } from 'semantic-ui-react'
import { CustomForm } from '../../components';
import { useForgotPasswordMutation } from '../../features'
import { useTitle, useFormState } from '../../hooks';

const links = [
    {
        to: "/login",
        text: "Click here to login if you have an account"
    },
    {
        to: "/signup",
        text: "Signup"
    }
];

export default function ForgotPassword() {
    useTitle("Forgot Password");
    const { formData, errors, setErrors, success, setSuccess, handleChange, resetForm } = useFormState({ email: "" });
    const [sendEmail, { isLoading: isSending }] = useForgotPasswordMutation();

    const handleSubmit = async () => {
        if (!isSending) {
            try {
                const { msg } = await sendEmail(formData).unwrap();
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
        <CustomForm width="500px" image title="Forgot Password" onSubmit={handleSubmit} links={links} success={success} error={errors[0]} color="teal">
            <p>An email will be sent to you with instructions on how to reset your password.</p>
            <Form.Input
                type='email'
                id='email'
                name='email'
                label='Email'
                placeholder='Enter your email'
                value={formData.email}
                onChange={handleChange}
                required
            />
        </CustomForm>
    );
}