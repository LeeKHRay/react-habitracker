import { useState } from 'react';
import { useOutletContext } from "react-router-dom";
import { Form, Table } from 'semantic-ui-react';
import { CustomForm, ProfileLink, ReportIcon, DataTable } from '../../../components';
import { useGetGoalsQuery } from '../../../features';
import { useTitle, useFormState, useDebounce } from '../../../hooks';
import dateFormat from "dateformat";

const headers = ['User', 'Goal name', 'Description', 'Subtask', 'End Date', 'Start Time', 'End Time', 'Report this goal'];

const sortbyOptions = [
    { key: "name", value: 'name', text: 'Goal name' },
    { key: "endDate", value: 'endDate', text: 'End date' },
    { key: "startTime", value: 'startTime', text: 'Start time' },
    { key: "endTime", value: 'endTime', text: 'End time' }
];

const orderOptions = [
    { key: '1', value: '1', text: 'Ascending' },
    { key: '-1', value: '-1', text: 'Descending' }
];

export default function SearchGoals() {
    useTitle("Search Goals");
    const { username } = useOutletContext();
    const [keyword, setKeyword] = useState("");
    const { formData, handleChange } = useFormState({
        sortby: "name", order: "1"
    });
    const debouncedKeyword = useDebounce(keyword, 500);

    const { data: goals, isFetching } = useGetGoalsQuery({ ...formData, keyword: debouncedKeyword }, { skip: !debouncedKeyword.trim() });

    const changekeyword = (e, { value }) => setKeyword(value);

    const createTable = () => {
        if (debouncedKeyword.trim().length === 0 && isFetching) {
            return null;
        }

        return (
            <DataTable
                data={goals}
                headers={headers}
                renderRow={({ gid, uid, owner, name, description, subtask, endDate, startTime, endTime }) => (
                    <Table.Row key={gid}>
                        <Table.Cell textAlign='left'>{owner !== username ? <ProfileLink uid={uid} username={owner} /> : owner}</Table.Cell>
                        <Table.Cell textAlign='left'>{name}</Table.Cell>
                        <Table.Cell textAlign='left'>{description || '-'}</Table.Cell>
                        <Table.Cell textAlign='left'>{subtask || '-'}</Table.Cell>
                        <Table.Cell>{dateFormat(endDate, "yyyy-mm-dd")}</Table.Cell>
                        <Table.Cell>{startTime || '-'}</Table.Cell>
                        <Table.Cell>{endTime || '-'}</Table.Cell>
                        <Table.Cell>{owner === username ? '-' : <ReportIcon to={`/user/goal/${gid}/report`} />}</Table.Cell>
                    </Table.Row>
                )}
                noContent='No goals are found'
            />
        );
    };

    return (
        <>
            <CustomForm width="580px" title="Search Goals" noButton>
                <p>You can search public goals through keywords.</p>
                <Form.Group widths='equal'>
                    <Form.Input
                        id='keyword'
                        name='keyword'
                        label='Keyword'
                        value={formData.keyword}
                        onChange={changekeyword}
                    />
                </Form.Group>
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