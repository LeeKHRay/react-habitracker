import React from 'react'
import { useNavigate } from 'react-router-dom';
import { Header, Image, Card } from 'semantic-ui-react'
import target from '../../assets/target.png';
import bicycling from '../../assets/bicycling.png';
import conversation from '../../assets/conversation.png';
import styles from './UserHome.module.css';
import { useTitle } from '../../hooks';

const functions = [
    {
        header: "GOALS",
        to: "/user/goal/create",
        image: target,
        description: "Set up a goal to step out of your comfort zone and challenge yourself - you might discover something beyond your imagination!"
    },
    {
        header: "ACTIVITIES",
        to: "/user/activity/create-one-off",
        image: bicycling,
        description: "Start an activity and find some hobby-buddies - meet new friends and be one another's support in this exploration!"
    },
    {
        header: "CHAT",
        to: "/user/chat",
        image: conversation,
        description: "Talk to friends when you are in doubt - share your experience or get some advice from the supportive user community!"
    }
];

export default function UserHome() {
    useTitle("Home");
    const navigate = useNavigate();

    const handleClick = (e, { to }) => {
        navigate(to);
    };

    return (
        <>
            <Header textAlign='center'>You can access different functions of Habitracker using links at the header. Explore your journey in Habitracker!</Header>
            <Card.Group stackable centered>
                {
                    functions.map(({ header, to, image, description }) =>
                        <Card link key={header} to={to} onClick={handleClick}>
                            <Image src={image} alt="" centered className={styles.cardImage} />
                            <Card.Content className={styles.cardContent}>
                                <Card.Header textAlign="center" className={styles.cardHeader}>{header}</Card.Header>
                                <Card.Description className={styles.cardDescription}>{description}</Card.Description>
                            </Card.Content>
                        </Card>
                    )
                }
            </Card.Group>
        </>
    )
}
