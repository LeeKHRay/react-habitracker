import { Header, Table } from 'semantic-ui-react'
import { Spinner, DataTable } from '../../../components';
import { useGetUsersScoreQuery } from '../../../features';
import { useTitle } from '../../../hooks';
import { useOutletContext } from 'react-router-dom';

const headers = ['Rank', 'User', 'Score*'];

export default function Leaderboard() {
    useTitle("Leaderboard");
    const { data: users, isLoading } = useGetUsersScoreQuery();
    const { username: selfUsername } = useOutletContext();

    if (isLoading) {
        return <Spinner />;
    }

    const rankedUsers = (() => {
        let rank = 0;
        let prevScore = -1;

        return users?.map((user) => {
            const { score } = user;
            if (score !== prevScore) { // check if the score is different from the previous one
                rank++;
            }
            prevScore = score;
            return { ...user, rank };
        }) ?? [];
    })();

    return (
        <>
            <Header as='h1' textAlign='center'>Leaderboard</Header>
            <DataTable
                data={rankedUsers}
                headers={headers}
                renderRow={({ uid, username, score, rank }) => {
                    const positive = selfUsername === username;

                    if (rank > 10) { // display the rank of other users
                        return null;
                    }

                    return (
                        <Table.Row key={uid}>
                            <Table.Cell positive={positive} width={4}>{rank}</Table.Cell>
                            <Table.Cell positive={positive} width={4} textAlign='left'>{username}</Table.Cell>
                            <Table.Cell positive={positive} width={4}>{score}</Table.Cell>
                        </Table.Row>
                    );
                }}
                striped={false}
            />
            <p style={{ textAlign: "center" }}><strong>* Remark: The scores are updated at midnight every day.</strong></p>
        </>
    );
}