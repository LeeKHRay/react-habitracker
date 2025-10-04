import { useEffect, useState, useRef, createContext } from 'react'

export const WebSocketContext = createContext(false, () => { });

export default function WebSocketProvider({ children }) {
    const [isConnected, setIsConnected] = useState(false);

    const ws = useRef(null);

    useEffect(() => {
        const webSocket = new WebSocket("ws:localhost:3001");

        webSocket.onopen = () => {
            console.log('WS connected');
            setIsConnected(true);
        }

        webSocket.onclose = () => {
            console.log('WS closed');
            setIsConnected(false);
        }

        ws.current = webSocket;

        return () => webSocket.close();
    }, []);

    return (
        <WebSocketContext.Provider value={[ws.current, isConnected]}>
            {children}
        </WebSocketContext.Provider>
    )
}
