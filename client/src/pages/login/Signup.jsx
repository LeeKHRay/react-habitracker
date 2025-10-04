import { useNavigate } from 'react-router-dom';
import { Form } from 'semantic-ui-react'
import { CustomForm } from '../../components';
import { useSignupMutation } from '../../features'
import { useTitle, useFormState } from '../../hooks';

const links = [
    {
        to: "/login",
        text: "Click here to login if you have an account"
    }
];

export default function Signup() {
    useTitle("Sign Up");
    const { formData, errors, setErrors, handleChange } = useFormState({ username: "", email: "", password: "", confirmPassword: "" });
    const [signup, { isLoading }] = useSignupMutation();
    const navigate = useNavigate();

    const handleSubmit = async () => {
        if (!isLoading) {
            try {
                const res = await signup(formData).unwrap();
                navigate('/login', { state: res });
            }
            catch ({ data }) {
                if (data.errors) {
                    setErrors(data.errors);
                }
            }
        }
    };

    return (
        <CustomForm width="550px" title="Sign Up" buttonText="Sign Up" onSubmit={handleSubmit} links={links} error={errors[0]} color="teal">
            <Form.Input
                id='username'
                name='username'
                label='Username'
                placeholder='Username'
                value={formData.username}
                onChange={handleChange}
                required
            />
            <Form.Input
                type="email"
                id="email"
                name='email'
                label='Email'
                placeholder='Email'
                value={formData.email}
                onChange={handleChange}
                required
            />
            <Form.Group widths='equal'>
                <Form.Input
                    type="password"
                    if='password'
                    name='password'
                    label='Password'
                    placeholder='Password'
                    value={formData.password}
                    onChange={handleChange}
                    required
                />

                <Form.Input
                    type="password"
                    id='confirmPassword'
                    name='confirmPassword'
                    label='Confirm Password'
                    placeholder='Confirm Password'
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                />
            </Form.Group>
        </CustomForm>
    );
}