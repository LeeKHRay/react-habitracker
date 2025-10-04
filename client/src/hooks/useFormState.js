import { useState } from "react";

export default function useFormState(formDataState, successState = null) {
    const [formData, setFormData] = useState(formDataState);
    const [errors, setErrors] = useState([]);
    const [success, setSuccess] = useState(successState);

    const handleChange = (e, { name, value, checked }) => {
        setFormData(formData => ({ ...formData, [name]: value !== undefined ? value || '' : checked }));
        setErrors(errors => errors.filter(error => error.name !== name && error.name !== "all"));
        setSuccess(null);
    };

    const resetForm = () => setFormData(formDataState);

    return {
        formData, setFormData,
        errors, setErrors,
        success, setSuccess,
        handleChange, resetForm
    };
}
