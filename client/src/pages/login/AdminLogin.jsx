import { Form } from 'semantic-ui-react'
import { CustomForm } from '../../components';
import { useAdminLoginMutation } from '../../features'
import { useFormState } from '../../hooks';
import useTitle from '../../hooks/useTitle';

const links = [
    {
        to: "/login",
        text: "Login as User"
    }
];

export default function AdminLogin() {
    useTitle("Login as Admin");
    const { formData, errors, setErrors, handleChange } = useFormState({ username: "", password: "" });
    const [login] = useAdminLoginMutation()

    const handleSubmit = async () => {
        try {
            const res = await login(formData).unwrap();
        }
        catch ({ data }) {
            if (data.errors) {
                setErrors(data.errors);
            }
        }
    };

    return (
        <CustomForm width="500px" image title="Login as Admin" buttonText="Login" onSubmit={handleSubmit} links={links} error={errors[0]} color="teal">
            <Form.Input
                id='username'
                name='username'
                label='Username'
                placeholder='Enter Username'
                value={formData.username}
                onChange={handleChange}
                required
            />
            <Form.Input
                type="password"
                id='password'
                name='password'
                label='Password'
                placeholder='Enter Password'
                value={formData.password}
                onChange={handleChange}
                required
            />
        </CustomForm>
    );
}