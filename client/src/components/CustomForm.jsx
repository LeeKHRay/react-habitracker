import React from 'react'
import { Link } from 'react-router-dom'
import { Message, Image, Form, Header } from 'semantic-ui-react'
import { CustomButton } from '.'
import styles from './CustomForm.module.css'
import loginAvatar from '../assets/login_avatar1.png'

export default function CustomForm({ children, width, marginTop = "5%", color = 'blue', image, title, links, noButton, buttonText, onSubmit, error, success }) {
    const formColorStyle = styles['form-' + color];
    const headerColorStyle = styles['header-' + color];

    return (
        <div id={formColorStyle} className={styles.form} style={{ width, marginTop }}>
            {image && <Image src={loginAvatar} size="tiny" circular centered />}
            <Header id={headerColorStyle} size="huge" textAlign='center' style={{ marginTop: 0 }}>{title}</Header>
            <Form error={!!error} success={!!success} size="big" onSubmit={onSubmit}>
                {children}
                {!noButton && <CustomButton buttonText={buttonText} color={color} />}
                <Message error
                    content={error?.msg}
                />
                <Message success
                    content={success?.msg}
                />
            </Form>
            {links?.map(({ to, text }, i) => <Link key={i} to={to} style={{ display: 'block' }}>{text}</Link>)}
        </div>
    );
}