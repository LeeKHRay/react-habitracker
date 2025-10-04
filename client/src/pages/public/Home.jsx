import React from 'react';
import { Link } from 'react-router-dom';
import { Header, Segment, Container, Image, Card } from 'semantic-ui-react'
import "react-responsive-carousel/lib/styles/carousel.min.css"; // requires a loader
import { Carousel } from 'react-responsive-carousel';
import { CarouselItem } from '../../components';
import { useTitle } from '../../hooks';
import report from '../../assets/report.png';
import conversation from '../../assets/conversation.png';
import fire from '../../assets/fire.png';
import background from '../../assets/photography.jpeg';

const features = [
    {
        header: "Better experience",
        image: report,
        description: "Receive customized weekly report and daily notification!"
    }, 
    {
        header: "Chatroom",
        image: conversation,
        description: "Share your experience and get advice from supportive users!"
    }, 
    {
        header: "Streaks",
        image: fire,
        description: "Maintain your streaks and compete with other users!"
    }
];

// use inline css to override styles in semantic-ui-react
const featuresStyle = {
    backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.6) 0%,rgba(0,0,0,0.6) 100%), url('${background}')`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    minHeight: 320,
    padding: 50
}

const fontFamily = {
    fontFamily: `'Baloo 2', cursive`
}

const fontSize = {
    fontSize: '20px'
}

export default function Home() {
    useTitle("Habitracker");

    return (
        <>
            <Segment attached vertical textAlign="center" style={{ padding: 0}}>
                <Carousel showStatus={false} showThumbs={false} emulateTouch useKeyboardArrows={false} infiniteLoop autoPlay interval={3000}>
                    <CarouselItem src="tracker.jpg" legend="Best Tracker"/>
                    <CarouselItem src="study_group.png" legend="Find Partners"/>
                    <CarouselItem src="learn.jpg" legend="Learn Faster"/>
                </Carousel>
            </Segment>

            <Segment attached vertical textAlign="center" secondary style={{ minHeight: 320, display: "flex", alignItems: "center" }}>
                <Container>
                    <Header as='h1' style={{...fontFamily, fontSize: '3em'}}>The Best Tracker to Develop Habits</Header>
                    <p as='h2' style={fontSize}>Feeling bored ? Want to meet like-minded friends ?</p>
                    <p as='h2' style={fontSize}><Link to="/signup">Register</Link> Now!</p>
                </Container>
            </Segment>

            <Segment attached vertical textAlign="center" secondary style={featuresStyle}>
                <Container>
                    <Header as='h1' inverted style={{...fontFamily, fontSize: '3em'}}>Features</Header>
                    <Card.Group id="card-group" stackable centered>
                    {
                        features.map(({header, image, description}) => 
                            <Card key={header}>
                                <Card.Content>
                                    <Header as='h1' style={fontFamily}>{header}</Header>
                                    <Image centered src={image} alt="" size="tiny" style={{backgroundColor: "white"}} />  
                                    <Card.Description style={{...fontSize, lineHeight: 1.5, padding: "15px 12px", margin: 10}}>{description}</Card.Description>
                                </Card.Content>
                            </Card>
                        )
                    }
                    </Card.Group>
                </Container>
            </Segment>
        </>
    );
}