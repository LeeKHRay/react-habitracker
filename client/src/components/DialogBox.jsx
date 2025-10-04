import { useState, useEffect, useContext, memo } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Header, Form, Comment, Button, Icon, Card } from 'semantic-ui-react'
import { WebSocketContext } from '../context/WebSocketProvider'
import Draggable from 'react-draggable'
import styles from './DialogBox.module.css'

export default memo(function DialogBox({ id, name, type, atFront, onClick, onClose }) {
    const { username } = useOutletContext();
    const [ws, isConnected] = useContext(WebSocketContext);
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState(null);

    useEffect(() => {
        if (isConnected) {
            const onmessage = e => {
                const [event, data] = JSON.parse(e.data);

                if (data.id === id) {
                    if (type === "chat") {
                        if (event === 'receiveMessages') {
                            setMessages(data.messages);
                        }
                        else if (event === 'receiveMessage') {
                            setMessages([data.message, ...messages]);
                        }
                    }
                    else if (type === "groupChat") {
                        if (event === 'receiveGroupMessages') {
                            setMessages(data.messages);
                        }
                        else if (event === 'receiveGroupMessage') {
                            setMessages([data.message, ...messages]);
                        }
                    }
                }
            };

            ws.addEventListener('message', onmessage);

            if (!messages) {
                if (type === "chat") {
                    ws.send(JSON.stringify(['getMessages', { id, to: name }]));
                }
                else if (type === "groupChat") {
                    ws.send(JSON.stringify(['getGroupMessages', { id }]));
                }
            }

            return () => ws.removeEventListener('message', onmessage);
        }
    }, [ws, isConnected, messages, id, name, type]);

    const handleChange = (e, { value }) => {
        setMessage(value);
    }

    const handleClick = () => {
        const trimedMessage = message.trim();
        if (trimedMessage !== "") {
            if (type === 'chat') {
                ws.send(JSON.stringify(['sendMessage', { id, to: name, message: trimedMessage, time: new Date() }]));
            }
            else if (type === 'groupChat') {
                ws.send(JSON.stringify(['sendGroupMessage', { id, message: trimedMessage, time: new Date() }]));
            }
            setMessage("");
        }
    }

    return (
        <Draggable
            handle=".handle-drag"
            bounds="div#root"
            onMouseDown={() => onClick(id)}
            defaultPosition={{ x: -200, y: -275 }}
            scale={1}
        >
            <div className={`${styles.dialogBox}${atFront ? ' ' + styles.atFront : ''}`}>
                <Card>
                    <Header className='handle-drag' block>
                        <Header.Content>{name}</Header.Content>
                        <Icon name='close' link fitted style={{ float: 'right' }} onClick={() => onClose(name)} />
                    </Header>
                    <Comment.Group className={styles.message}>
                        {
                            messages?.map(({ from, message, time }, i) =>
                                <Comment key={i}>
                                    <Comment.Content style={{ borderBottom: "1px dotted #ccc" }}>
                                        <Comment.Author as='span'>
                                            {
                                                from === username ?
                                                    <span className={styles.green}>You</span> :
                                                    <span className={styles.red}>{from}</span>
                                            }
                                        </Comment.Author>
                                        <Comment.Metadata>
                                            <div>{time}</div>
                                        </Comment.Metadata>
                                        <Comment.Text>
                                            <p>{message}</p>
                                        </Comment.Text>
                                    </Comment.Content>
                                </Comment>
                            )
                        }
                    </Comment.Group>

                    <Form onSubmit={handleClick}>
                        <Form.TextArea value={message} onChange={handleChange} />
                        <Button content='Send' primary />
                    </Form>
                </Card>
            </div>
        </Draggable>
    );
});
