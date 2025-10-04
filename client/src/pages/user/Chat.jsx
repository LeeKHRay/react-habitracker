import { useEffect, useState, useContext, useCallback } from 'react'
import { Header, Table, Icon, Label } from 'semantic-ui-react'
import { Spinner, DialogBox, ProfileLink, DataTable } from '../../components'
import { useTitle } from '../../hooks'
import { WebSocketContext } from '../../context/WebSocketProvider'

const headers = ["User", "Status", "Chat"];

export default function Chat() {
    useTitle("Chat with other Habitracker users");
    const [ws, isConnected] = useContext(WebSocketContext);
    const [users, setUsers] = useState(null);
    const [atFront, setAtFront] = useState(null);

    useEffect(() => {
        if (isConnected) {
            ws.onmessage = e => {
                const [event, data] = JSON.parse(e.data);
                if (event === 'updateStatus') {
                    setUsers(users => ({ ...users, [data.username]: { ...users[data.username], online: data.online } }));
                }
                else if (event === 'receiveUsers') {
                    setUsers(data);
                }
            }

            ws.send(JSON.stringify(['getUsers']));
        }
    }, [ws, isConnected]);

    const handleClick = useCallback(uid => {
        setAtFront(uid);
    }, []);

    const toggleDialogBox = useCallback(username => {
        setUsers(users => {
            const hasDialogBox = !users[username].hasDialogBox;
            setAtFront(hasDialogBox ? users[username].uid : null);
            return {
                ...users,
                [username]: {
                    ...users[username],
                    hasDialogBox
                }
            }
        });
    }, []);

    if (!users) {
        return <Spinner />
    }

    const usernames = Object.keys(users);
    if (usernames.length === 0) {
        return <Header as='h3' textAlign='center'>No other users in Habitracker</Header>
    }

    return (
        <>
            {
                usernames.map(username => {
                    const { uid, hasDialogBox } = users[username];
                    return hasDialogBox &&
                        <DialogBox
                            key={uid}
                            id={uid}
                            name={username}
                            type="chat"
                            atFront={atFront === uid}
                            onClick={handleClick}
                            onClose={toggleDialogBox}
                        />
                })
            }
            <Header as='h1' textAlign='center'>Chat with other Habitracker users</Header>
            <DataTable
                data={usernames}
                headers={headers}
                renderRow={otherUsername => {
                    const { online, uid } = users[otherUsername];
                    return (
                        <Table.Row key={otherUsername}>
                            <Table.Cell textAlign='left'><ProfileLink uid={uid} username={otherUsername} /></Table.Cell>
                            <Table.Cell width={3}>
                                {
                                    online ?
                                        <Label color='green' horizontal>Online</Label> :
                                        <Label color='red' horizontal>Offline</Label>
                                }
                            </Table.Cell>
                            <Table.Cell width={3}><Icon link name='talk' size='large' onClick={() => toggleDialogBox(otherUsername)} /></Table.Cell>
                        </Table.Row>
                    )
                }}
                celled
            />
        </>
    );
}
