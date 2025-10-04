import React from 'react';
import { Header, Table } from 'semantic-ui-react';
import TableHeader from './TableHeader';

export default function DataTable({ data, headers, renderRow, noContent = null, textAlign = 'center', striped = true, celled = false }) {
    if (data == null || data.length === 0) {
        return noContent != null ? <Header as='h3' textAlign='center'>{noContent}</Header> : null;
    }

    return (
        <Table
            style={{ marginLeft: 'auto', marginRight: 'auto' }}
            collapsing
            unstackable
            textAlign={textAlign}
            striped={striped}
            celled={celled}
        >
            <TableHeader headers={headers} />
            <Table.Body>
                {data.map(item => renderRow(item))}
            </Table.Body>
        </Table>
    );
};