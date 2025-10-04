import { useState } from 'react';
import { useOutletContext } from "react-router-dom";
import { Form, Icon, Table } from 'semantic-ui-react';
import { CustomForm, ProfileLink, ActivityDetailsLink, ReportIcon, DataTable } from '../../../components';
import { useJoinActivityMutation, useGetActivitiesQuery } from '../../../features';
import { useTitle, useFormState, useDebounce } from '../../../hooks';

const headers = ['Host', 'Activity Name', 'Type', 'Date and time', 'Day 1', 'Time 1', 'Day 2', 'Time 2', 'Day 3', 'Time 3', 'Join Activity', 'Report this activity'];

const sortbyOptions = [
    { key: "name", value: 'name', text: 'Activity name' },
    { key: "repetition", value: 'repetition', text: 'Repetition' }
];

const orderOptions = [
    { key: '1', value: '1', text: 'Ascending' },
    { key: '-1', value: '-1', text: 'Descending' }
];

export default function SearchActivities() {
    useTitle("Search Activities");
    const { username } = useOutletContext();
    const [keyword, setKeyword] = useState("");
    const { formData, handleChange } = useFormState({
        sortby: "name", order: "1"
    });
    const debouncedKeyword = useDebounce(keyword, 500);

    const { data: activities, isFetching } = useGetActivitiesQuery({ ...formData, keyword: debouncedKeyword }, { skip: !debouncedKeyword.trim() });

    const [joinActivity, { isLoading: isJoining }] = useJoinActivityMutation(formData);

    const changekeyword = (e, { value }) => setKeyword(value);

    const createTable = () => {
        if (debouncedKeyword.trim().length === 0 && isFetching) {
            return null;
        }

        const handleClick = aid => {
            if (!isJoining) {
                joinActivity(aid);
            }
        };

        return (
            <DataTable
                data={activities}
                headers={headers}
                renderRow={({ aid, uid, host, name, repetition, dateTime, dayTime, joined }) => (
                    <Table.Row key={aid}>
                        <Table.Cell textAlign='left'>{host !== username ? <ProfileLink uid={uid} username={host} /> : host}</Table.Cell>
                        <Table.Cell textAlign='left'><ActivityDetailsLink aid={aid} name={name} /></Table.Cell>
                        <Table.Cell>{repetition === 0 ? 'One-off' : 'Recurring'}</Table.Cell>
                        <Table.Cell>{dateTime || '-'}</Table.Cell>
                        <Table.Cell>{dayTime?.[0]?.day || '-'}</Table.Cell>
                        <Table.Cell>{dayTime?.[0]?.time || '-'}</Table.Cell>
                        <Table.Cell>{dayTime?.[1]?.day || '-'}</Table.Cell>
                        <Table.Cell>{dayTime?.[1]?.time || '-'}</Table.Cell>
                        <Table.Cell>{dayTime?.[2]?.day || '-'}</Table.Cell>
                        <Table.Cell>{dayTime?.[2]?.time || '-'}</Table.Cell>
                        <Table.Cell>
                            {
                                joined ?
                                    <Icon name='check' color='green' /> :
                                    <Icon link name='add' onClick={() => handleClick(aid)} />
                            }
                        </Table.Cell>
                        <Table.Cell>{host === username ? '-' : <ReportIcon to={`/user/activity/${aid}/report`} />}</Table.Cell>
                    </Table.Row>
                )}
                noContent={`No activities are found`}
            />
        );
    };

    return (
        <>
            <CustomForm width="580px" title="Search Activities" noButton>
                <p>You can search public activities through keywords.</p>
                <Form.Input
                    id='keyword'
                    name='keyword'
                    label='Keyword'
                    value={keyword}
                    onChange={changekeyword}
                />
                <Form.Group inline>
                    <label>Sort by</label>
                    <Form.Dropdown fluid
                        name="sortby"
                        value={formData.sortby}
                        selection
                        options={sortbyOptions}
                        onChange={handleChange}
                    />
                    <label>Order</label>
                    <Form.Dropdown fluid
                        name="order"
                        value={formData.order}
                        selection
                        options={orderOptions}
                        onChange={handleChange}
                    />
                </Form.Group>
            </CustomForm>

            {createTable()}
        </>
    );
}