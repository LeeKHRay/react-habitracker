import { useEffect } from 'react'
import { useOutletContext, useNavigate } from 'react-router-dom';
import { Form } from 'semantic-ui-react'
import { Spinner, CustomForm } from '../../components';
import { useLazyGetUserProfileQuery, useUpdateUserProfileMutation } from '../../features'
import { useTitle, useFormState } from '../../hooks';

export default function EditProfile() {
    useTitle("Edit Profile");
    const { uid } = useOutletContext();
    const { formData, setFormData, errors, setErrors, handleChange } = useFormState(null);
    const [getUserDetails] = useLazyGetUserProfileQuery();
    const [updateUserProfile, { isLoading: isUpdating }] = useUpdateUserProfileMutation();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUserDetails = async () => {
            try {
                const { user } = await getUserDetails(uid).unwrap();
                setFormData({ ...user, avatar: null });
            }
            catch (err) {
                console.error(err);
            }
        };

        fetchUserDetails();
    }, []);

    if (!formData) {
        return <Spinner />
    }

    const handleFileChange = ({ target }) => {
        setFormData(formData => ({ ...formData, avatar: target.files[0] }));
        setErrors([]);
    };

    const handleSubmit = async () => {
        if (!isUpdating) {
            try {
                if (formData.avatar?.size > 0.5 * 1024 * 1024) {
                    return setErrors([{ name: 'avatar', msg: "The filesize of the image is too large" }])
                }
                await updateUserProfile({ uid, formData }).unwrap();
                navigate("/user/profile/" + uid);
            }
            catch ({ data }) {
                if (data.errors) {
                    setErrors(data.errors);
                }
            }
        }
    };

    return (
        <CustomForm width="630px" title="Edit Profile" buttonText="Save" onSubmit={handleSubmit} error={errors[0]}>
            <p>Username: {formData.username}</p>
            <p>Email: {formData.email}</p>
            <Form.Input
                id='firstName'
                name='firstName'
                label='First Name'
                value={formData.firstName}
                onChange={handleChange}
            />
            <Form.Input
                id='lastName'
                name='lastName'
                label='Last Name'
                value={formData.lastName}
                onChange={handleChange}
            />
            <Form.TextArea
                id='welcomeMessage'
                name='welcomeMessage'
                label='Welcome Message'
                value={formData.welcomeMessage}
                onChange={handleChange}
                rows={4}
                style={{ minHeight: 120 }}
            />
            <Form.Input
                type='file'
                id='avatar'
                name='avatar'
                label='Upload Avatar (choose a jpg/jpeg/png image)'
                accept=".jpg, .jpeg, .png"
                onChange={handleFileChange}
            />
        </CustomForm>
    );
}
