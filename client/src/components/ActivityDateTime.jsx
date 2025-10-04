import { List } from 'semantic-ui-react';

const repetitionToStr = { 1: "once", 2: "twice", 3: "three times" };

export default function ActivityDateTime({ activity }) {
    if (activity.repetition === 0) {
        return (
            <p>Date and time: {activity.dateTime}</p>
        );
    }

    return (
        <>
            <p>The activity will be held {repetitionToStr[activity.repetition]} a week on: </p>
            <List bulleted>
                {activity.dayTime.map(({ day, time }) => <List.Item key={day}>{day} at {time}</List.Item>)}
            </List>
        </>
    )
}
