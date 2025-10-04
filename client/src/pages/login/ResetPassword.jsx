import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Form } from 'semantic-ui-react'
import { CustomForm, Spinner } from '../../components';
import { useVerifyTokenQuery, useResetPasswordMutation } from '../../features'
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

export default function ResetPassword() {
    useTitle("Reset Password");
    const location = useLocation();
    const { uid, token } = useParams();
    const navigate = useNavigate();
    const { formData, errors, setErrors, handleChange } = useFormState({ password: "", confirmPassword: "" }, location.state);
    const { data, isLoading: isVerifying, isError } = useVerifyTokenQuery({ uid, token }, { refetchOnMountOrArgChange: true });
    const [resetPassword, { isLoading: isReseting }] = useResetPasswordMutation();

    const handleSubmit = async () => {
        if (!isReseting) {
            try {
                const res = await resetPassword({ uid, token, formData }).unwrap();
                navigate("/login", { state: res });
            }
            catch ({ data }) {
                if (data.errors) {
                    setErrors(data.errors);
                }
            }
        }
    };

    return (
        isVerifying ?
            <Spinner /> :
            !isError ?
                <CustomForm width="500px" image title="Reset Password" onSubmit={handleSubmit} links={links} error={errors[0]} color="teal">
                    <Form.Input
                        type="password"
                        if='password'
                        name='password'
                        label='New Password'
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
                </CustomForm> :
                <Navigate to="/forgot-password" replace={true} />
    );
}