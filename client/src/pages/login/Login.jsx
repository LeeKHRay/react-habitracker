import { useLocation } from 'react-router-dom';
import { Form } from 'semantic-ui-react'
import { CustomForm } from '../../components';
import { useLoginMutation } from '../../features'
import { useTitle, useFormState } from '../../hooks';

const links = [
    {
        to: "/signup",
        text: "Signup"
    },
    {
        to: "/forgot-password",
        text: "Forgot password"
    },
    {
        to: "/admin-login",
        text: "Login as administrator"
    }
];

export default function Login() {
    useTitle("Login");
    const location = useLocation();
    const { formData, errors, setErrors, success, handleChange } = useFormState({ usernameOrEmail: "", password: "" }, location.state);
    const [login, { isLoading }] = useLoginMutation();

    const handleSubmit = async () => {
        if (!isLoading) {
            try {
                await login(formData).unwrap();
                // redirect in LoginRoute
            }
            catch ({ data }) {
                if (data.errors) {
                    setErrors(data.errors);
                }
            }
        }
    };

    return (
        <CustomForm width="500px" image title="Login" buttonText="Login" onSubmit={handleSubmit} links={links} success={success} error={errors[0]} color="teal">
            <Form.Input
                id='usernameOrEmail'
                name='usernameOrEmail'
                label='Username / Email'
                placeholder='Enter Username / Email'
                value={formData.usernameOrEmail}
                onChange={handleChange}
                required
            />
            <Form.Input
                type="password"
                id='password'
                name='password'
                label='Password'
                placeholder='Password'
                value={formData.password}
                onChange={handleChange}
                required
            />
        </CustomForm>
    );
}