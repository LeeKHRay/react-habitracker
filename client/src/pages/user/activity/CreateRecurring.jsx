import { Link, useOutletContext } from 'react-router-dom';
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

export default function CreateRecurring() {
    useTitle("Create Recurring Activity");
    const { username } = useOutletContext();
    const { formData, setFormData, errors, setErrors, success, setSuccess, handleChange, resetForm } = useFormState({
        name: "", location: "Central & Western", dateTimeRemark: "", generalRemark: "",
        dayTime: [
            { checked: false, day: "Sunday", time: "" },
            { checked: false, day: "Monday", time: "" },
            { checked: false, day: "Tuesday", time: "" },
            { checked: false, day: "Wednesday", time: "" },
            { checked: false, day: "Thursday", time: "" },
            { checked: false, day: "Friday", time: "" },
            { checked: false, day: "Saturday", time: "" },
        ]
    });

    const [createActivity, { isLoading }] = useCreateActivityMutation();

    const selectDay = (i, checked) => {
        const newDayTime = [...formData.dayTime];
        newDayTime[i] = { ...newDayTime[i], checked };

        setFormData(formData => ({ ...formData, dayTime: newDayTime }));
        setErrors(errors => {
            return errors.filter(error => error.name !== 'dayTime' && !/dayTime\[[0-2]\]\.time/.test(error.name));
        });
    };

    const changeTime = (i, value) => {
        const newDayTime = [...formData.dayTime];
        newDayTime[i] = { ...newDayTime[i], time: value };

        setFormData(formData => ({ ...formData, dayTime: newDayTime }))
        setErrors(errors => errors.filter(error => !/dayTime\[[0-2]\]\.time/.test(error.name)));
    };

    const handleSubmit = async () => {
        if (!isLoading) {
            try {
                const { msg } = await createActivity({
                    type: "recurring", formData: {
                        ...formData,
                        dayTime: formData.dayTime.reduce((dayTime, { checked, day, time }) => {
                            if (checked) {
                                dayTime.push({ day, time });
                            }
                            return dayTime;
                        }, [])
                    }
                }).unwrap();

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
        <CustomForm width="550px" marginTop="1%" title="Create Recurring Activity" buttonText="Create" onSubmit={handleSubmit} success={success} error={errors[0]}>
            <p>{username}, create a recurring activity now and meet some new hobby-buddies! (ง •̀_•́)ง</p>
            <p>A recurring activity happens 1 to 3 times per week. This can make you stick to an activity and form a new habit</p>
            <Form.Input
                id='name'
                name='name'
                label='Name'
                placeholder='Name of the activity'
                value={formData.name}
                onChange={handleChange}
                required
            />
            <p>You can choose at most 3 days and its corresponding time that you want to host this activity. If
                you want to do something on a daily basis, <u><Link to="/user/goal/create" style={{ color: 'blue' }}>start a goal</Link></u>.</p>
            {
                formData.dayTime.map(({ checked, day, time }, i) =>
                    <Form.Group key={i} inline>
                        <Form.Checkbox
                            id={day}
                            name="dayTime"
                            onChange={(e, { checked }) => selectDay(i, checked)}
                            checked={checked} />
                        <label htmlFor={day} style={{ display: "inline-block", width: 90 }}>{day}</label>
                        <Form.Input
                            type="time"
                            value={time}
                            onChange={(e, { value }) => changeTime(i, value)}
                        />
                    </Form.Group>
                )
            }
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