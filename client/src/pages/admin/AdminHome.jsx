import React from 'react'
import { Header } from 'semantic-ui-react'
import { useTitle } from '../../hooks'

export default function AdminHome() {
    useTitle("Home");

    return (
        <>
            <Header textAlign='center' size='huge'>Welcome Admin</Header>
            <Header textAlign='center' size='large'>You can view the reports and remove inappropriate users, goals and activities.</Header>
        </>
    )
}
