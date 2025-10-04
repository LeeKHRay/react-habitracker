import { Dimmer, Loader } from 'semantic-ui-react';

export default function Spinner({ dimmer }) {
    return (
        dimmer ? (
            <Dimmer active>
                <Loader content='Loading...' size='massive' />
            </Dimmer>
        ) : (
            <Loader active content='Loading...' size='massive' />
        )
    );
}
