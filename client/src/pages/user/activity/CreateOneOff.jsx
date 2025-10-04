import { Form } from 'semantic-ui-react';
import { CustomForm } from '../../../components';
import { useCreateActivityMutation } from '../../../features';
import { useTitle, useFormState } from '../../../hooks';

const locationOptions = [
    { key: "Central & Western", value: "Central & Western", text: "Central & Western" },
    { key: "Eastern", value: "Eastern", text: "Eastern" },
    { key: "Islands", value: "Islands", text: "Islands" },
    { key: "Kowloon City", value: "Kowloon City", text: "Kowloon City" },
    { key: "Kwai Tsing", value: "Kwai Tsing", text: "Kwai Tsing" },
    { key: "Kwun Tong", value: "Kwun Tong", text: "Kwun Tong" },
    { key: "North", value: "North", text: "North" },
    { key: "Sai Kung", value: "Sai Kung", text: "Sai Kung" },
    { key: "Sha Tin", value: "Sha Tin", text: "Sha Tin" },
    { key: "Sham Shui Po", value: "Sham Shui Po", text: "Sham Shui Po" },
    { key: "Southern", value: "Southern", text: "Southern" },
    { key: "Tai Po", value: "Tai Po", text: "Tai Po" },
    { key: "Tsuen Wan", value: "Tsuen Wan", text: "Tsuen Wan" },
    { key: "Tuen Mun", value: "Tuen Mun", text: "Tuen Mun" },
    { key: "Wan Chai", value: "Wan Chai", text: "Wan Chai" },
    { key: "Wong Tai Sin", value: "Wong Tai Sin", text: "Wong Tai Sin" },
    { key: "Yau Tsim Mong", value: "Yau Tsim Mong", text: "Yau Tsim Mong" },
    { key: "Yuen Long", value: "Yuen Long", text: "Yuen Long" },
    { key: "Online", value: "Online", text: "Online" },
    { key: "Others", value: "Others", text: "Others" },
];

export default function CreateOneOff() {
    useTitle("Create One-off Activity");
    const { formData, errors, setErrors, success, setSuccess, handleChange, resetForm } = useFormState({
        name: "", date: "", time: "", location: "Central & Western", dateTimeRemark: "", generalRemark: ""
    });
    const [createActivity, { isLoading }] = useCreateActivityMutation();

    const handleSubmit = async () => {
        if (!isLoading) {
            try {
                const { msg } = await createActivity({ type: "one-off", formData }).unwrap();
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
        <CustomForm width="550px" marginTop="1%" title="Create One-off Activity" buttonText="Create" onSubmit={handleSubmit} success={success} error={errors[0]}>
            <p>You can create an one-off activity now and see if the activity mode and your new hobby-buddies suit you!</p>
            <Form.Input
                id='name'
                name='name'
                label='Name'
                placeholder='Name of the activity'
                value={formData.name}
                onChange={handleChange}
                required
            />
            <Form.Input inline
                type="date"
                id='date'
                name='date'
                label="Date (Optional)"
                value={formData.date}
                onChange={handleChange}
                required
            />
            <Form.Input inline
                type="time"
                id='time'
                name='time'
                label="Time (Optional)"
                value={formData.time}
                onChange={handleChange}
                required
            />
            <Form.Dropdown inline
                name="location"
                label="Location"
                value={formData.location}
                search
                selection
                options={locationOptions}
                onChange={handleChange}
            />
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
        </CustomForm>
    );
}