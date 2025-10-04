import React from 'react'
import { Table } from 'semantic-ui-react'

const headerCellStyle = { color: 'white', backgroundColor: '#006f98' };

export default function TableHeader({ headers }) {
    return (
        <Table.Header>
            <Table.Row>
                {
                    headers.map(header => <Table.HeaderCell key={header} style={headerCellStyle}>{header}</Table.HeaderCell>)
                }
            </Table.Row>
        </Table.Header>
    );
}
