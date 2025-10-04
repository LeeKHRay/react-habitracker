import { Grid, Segment, Header } from 'semantic-ui-react'
import { Logo } from '../components';

const fontFamily = {
    fontFamily: `'Baloo 2', cursive`
}

const fontSize = {
    fontSize: '20px'
}

export default function Footer() {
    return (
        <Segment attached="bottom" vertical>
            <Grid padded="vertically" stackable textAlign='center' verticalAlign='top'>
                <Grid.Row>
                    <Grid.Column />
                    <Grid.Column width={4}>
                        <Logo />
                    </Grid.Column>
                    <Grid.Column width={4}>
                        <Header as='h2' style={fontFamily}>About us</Header>
                        <p style={fontSize}>We are students from CUHK CSCI3100</p>
                    </Grid.Column>
                    <Grid.Column width={4}>
                        <Header as='h2' style={fontFamily}>Contact us</Header>
                        <p style={fontSize}>E-mail: <a href="mailto:habitracker.noreply@gmail.com">habitracker.noreply@gmail.com</a></p>
                    </Grid.Column>
                    <Grid.Column />
                </Grid.Row>
            </Grid>
        </Segment>
    );
}