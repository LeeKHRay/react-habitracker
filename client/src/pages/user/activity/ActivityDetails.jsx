import { useParams, useOutletContext, Navigate, useNavigate } from 'react-router-dom';
import { List } from 'semantic-ui-react';
import { CustomButton, CustomForm, Spinner, ActivityDateTime } from '../../../components';
import { useGetActivityQuery, useJoinActivityMutation, useQuitActivityMutation } from '../../../features';
import { useTitle } from '../../../hooks';

export default function ActivityDetails() {
    useTitle("Activity Details");
    const { username } = useOutletContext();
    const { aid } = useParams();
    const navigate = useNavigate();

    const { data: activity, isLoading } = useGetActivityQuery(aid);
    const [joinActivity, { isLoading: isJoining }] = useJoinActivityMutation();
    const [quitActivity, { isLoading: isQuiting }] = useQuitActivityMutation();

    const handleClick = (action) => {
        if (action === 'join') {
            if (!isJoining) {
                joinActivity(aid);
            }
        }
        else {
            if (!isQuiting) {
                quitActivity(aid);
            }
        }
    }

    if (isLoading) {
        return <Spinner />
    }

    if (activity == null || (!activity.open && !activity.joined)) {
        return <Navigate to="/user/activity/my-activities" replace={true} />
    }

    return (
        <CustomForm width="700px" title="Activity Details" noButton>
            <p>Host: {activity.host}</p>
            <p>Activity name: {activity.name}</p>

            <ActivityDateTime activity={activity} />

            <p>Location: {activity.location}</p>
            <p>Remark on the date and time: {activity.dateTimeRemark || '-'}</p>
            <p>General remark: {activity.generalRemark || '-'}</p>

            {
                activity.members.length > 0 ?
                    <>
                        <p>Members:</p>
                        <List bulleted>
                            {activity.members.map(({ uid, username: memberUsername }) =>
                                username === memberUsername ?
                                    <List.Item key={uid}>{username}</List.Item> :
                                    <List.Item key={uid} onClick={() => navigate("/user/profile/" + uid)} style={{ cursor: "pointer" }}>{memberUsername}</List.Item>
                            )
                            }
                        </List>
                    </> :
                    <p>No users joined this activity</p>
            }

            {
                activity.host !== username && (
                    activity.joined ?
                        <CustomButton type='button' color='blue' buttonText="Quit this activity" onClick={() => handleClick('quit')} /> :
                        <CustomButton type='button' color='blue' buttonText="Join this activity" onClick={() => handleClick('join')} />
                )
            }
        </CustomForm>
    );
}