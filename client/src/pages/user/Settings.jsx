import { useEffect } from 'react'
import { Form } from 'semantic-ui-react'
import { Spinner, CustomForm } from '../../components';
import { useLazyGetUserSettingsQuery, useUpdateUserSettingsMutation } from '../../features'
import { useTitle, useFormState } from '../../hooks'

export default function Profile() {
    useTitle("Settings");
    const { formData, setFormData, success, setSuccess, handleChange } = useFormState(null);
    const [getUserSettings] = useLazyGetUserSettingsQuery();
    const [updateUserSettings, { isLoading: isUpdating }] = useUpdateUserSettingsMutation();

    useEffect(() => {
        const fetchUserSettings = async () => {
            try {
                const user = await getUserSettings().unwrap();
                setFormData(user);
            }
            catch (err) {
                console.error(err);
            }
        };

        fetchUserSettings();
    }, []);

    if (!formData) {
        return <Spinner />
    }

    const handleSubmit = async () => {
        if (!isUpdating) {
            try {
                const { msg } = await updateUserSettings(formData).unwrap();
                setSuccess({ msg });
            }
            catch ({ data }) {
                console.error(data);
            }
        }
    };

    return (
        <CustomForm width="630px" title="Settings" buttonText="Save" onSubmit={handleSubmit} success={success}>
            <p>Personalize services according to your needs</p>
            <Form.Checkbox
                id="receiveDailyReminder"
                name="receiveDailyReminder"
                label="Receive goal reminder daily via email"
                onChange={handleChange}
                checked={formData.receiveDailyReminder}
            />
            <Form.Checkbox
                id="receiveWeeklyReport"
                name="receiveWeeklyReport"
                label="Receive weekly report via email"
                onChange={handleChange}
                checked={formData.receiveWeeklyReport}
            />
        </CustomForm>
    )
}
