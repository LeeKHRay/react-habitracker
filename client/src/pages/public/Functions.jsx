import { Header, Segment, Container } from 'semantic-ui-react'
import { useTitle } from '../../hooks'
import chatTemplate from '../../assets/chat_template.png'
import createGoalTemplate from '../../assets/create_goal_template.png'
import searchactivitiesTemplate from '../../assets/search_activities_template.png'


const functions = [
    {
        title: "Chatroom (Personal / Group Chat)", 
        image: chatTemplate,
        alt: "Chatroom"
    },
    {
        title: "Search Activities", 
        image: searchactivitiesTemplate,
        alt: "Activities Search" 
    },
    {
        title: "Create your own goal!", 
        image: createGoalTemplate,
        alt: "Create goal"
    }
];

export default function Functions() {
    useTitle("About");
    
    return (
        <div>
        {
            functions.map(({title, image, alt}) => 
                <Segment key={title} attached vertical textAlign="center">
                    <Container>
                        <Header as='h1' style={{fontFamily: `'Baloo 2', cursive`}}>{title}</Header>
                        <img src={image} alt={alt} style={{maxWidth: "100%"}} />
                    </Container>
                </Segment>
            )
        }
        </div>
    );
}