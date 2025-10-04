import React from 'react'
import { Link, Navigate, useOutletContext, useParams } from 'react-router-dom';
import { Image, Card, Label, List } from 'semantic-ui-react'
import { Spinner, CustomButton } from '../../components';
import { useGetUserProfileQuery } from '../../features'
import { useTitle } from '../../hooks'

export default function Profile() {
    useTitle("Profile");
    let { uid } = useParams();
    uid = parseInt(uid, 10);
    const { uid: selfUid } = useOutletContext();
    const { data: { user } = {}, isLoading } = useGetUserProfileQuery(uid, { refetchOnMountOrArgChange: true });

    if (isLoading) {
        return <Spinner />
    }

    if (!user) {
        return <Navigate to={"/user/profile/" + selfUid} replace={true} />
    }

    return (
        <Card centered style={{ width: '25%', minWidth: 380 }}>
            <Card.Content>
                <Image src={`http://localhost:3001/avatar/${user.avatar}?v=${Date.now()}`} alt="Avatar" size='small' style={{ display: 'block', margin: '0 auto' }} />
                <Card.Header textAlign="center" style={{ paddingTop: "10px" }}>{user.username}</Card.Header>
                <Card.Description>
                    <List selection>
                        <List.Item>
                            <Label horizontal content='Email' icon='mail' />
                            <span>{user.email}</span>
                        </List.Item>
                        <List.Item>
                            <Label horizontal content='First name' icon='star' />
                            <span>{user.firstName || '-'}</span>
                        </List.Item>
                        <List.Item>
                            <Label horizontal content='Last name' icon='star outline' />
                            <span>{user.lastName || '-'}</span>
                        </List.Item>
                        <List.Item>
                            <Label horizontal content='Welcome Message' icon='heart' />
                            <span>{user.welcomeMessage ? <p>{user.welcomeMessage}</p> : '-'}</span>
                        </List.Item>
                    </List>
                </Card.Description>
            </Card.Content>
            {
                uid === selfUid &&
                <Card.Content>
                    <Link to={`/user/profile/edit`}><CustomButton centered color='blue' buttonText="Edit Profile" /></Link>
                </Card.Content>
            }
        </Card>
    );
}
