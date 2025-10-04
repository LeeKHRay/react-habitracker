import React from 'react';
import styles from './CustomButton.module.css'

const centerStyle = { display: 'block', margin: 'auto' };
const marginStyle = { marginLeft: 10 };

export default function CustomButton({ buttonText, type, centered, spaced, color = 'teal', onClick }) {
    return (
        <button
            className={`${styles.button} ${styles['button-' + color]}`}
            style={(spaced && marginStyle) || (centered && centerStyle)}
            type={type || "submit"}
            onClick={onClick}
        >
            {buttonText || "Submit"}
        </button>
    );
}