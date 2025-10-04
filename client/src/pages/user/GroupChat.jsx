import { useEffect, useState, useContext, useCallback } from 'react'
import { Header, Table, Icon } from 'semantic-ui-react'
import { TableHeader, ActivityDetailsLink, Spinner, DialogBox, DataTable } from '../../components'
import { useTitle } from '../../hooks'
import { WebSocketContext } from '../../context/WebSocketProvider'

const headers = ["Activity", "Chat"];

export default function GroupChat() {
    useTitle("Chat with users of the same activities");
    const [ws, isConnected] = useContext(WebSocketContext);
    const [activities, setActivities] = useState(null);
    const [atFront, setAtFront] = useState(null);

    useEffect(() => {
        if (isConnected) {
            ws.onmessage = e => {
                const [event, data] = JSON.parse(e.data);
                if (event === 'receiveActivities') {
                    setActivities(data);
                }
            }

            ws.send(JSON.stringify(['getActivities']));
        }
    }, [ws, isConnected]);

    const handleClick = useCallback(aid => {
        setAtFront(aid);
    }, []);

    const toggleDialogBox = useCallback(activityName => {
        setActivities(activities => {
            const hasDialogBox = !activities[activityName].hasDialogBox;
            setAtFront(hasDialogBox ? activities[activityName].aid : null);
            return {
                ...activities,
                [activityName]: {
                    ...activities[activityName],
                    hasDialogBox
                }
            }
        });
    }, []);

    if (!activities) {
        return <Spinner />
    }
    const activityNames = Object.keys(activities);
    if (activityNames.length === 0) {
        return <Header as='h3' textAlign='center'>You have not joined any activities</Header>
    }

    return (
        <>
            {
                activityNames.map(activityName => {
                    const { aid, hasDialogBox } = activities[activityName];
                    return hasDialogBox &&
                        <DialogBox
                            key={aid}
                            id={aid}
                            name={activityName}
                            type="groupChat"
                            atFront={atFront === aid}
                            onClick={handleClick}
                            onClose={toggleDialogBox}
                        />
                })
            }
            <Header as='h1' textAlign='center'>Chat with users of the same activities</Header>
            <DataTable
                data={activityNames}
                headers={headers}
                renderRow={activityName => (
                    <Table.Row key={activityName}>
                        <Table.Cell textAlign='left'><ActivityDetailsLink aid={activities[activityName].aid} name={activityName} /></Table.Cell>
                        <Table.Cell width={2}><Icon link name='talk' size='large' onClick={() => toggleDialogBox(activityName)} /></Table.Cell>
                    </Table.Row>
                )}
                celled
            />
        </>
    );
}
