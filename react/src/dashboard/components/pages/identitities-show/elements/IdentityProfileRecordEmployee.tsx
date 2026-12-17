import React from 'react';
import { ProfileRecord } from '../../../../props/models/Sponsor/SponsorIdentity';
import TableEmptyValue from '../../../elements/table-empty-value/TableEmptyValue';

export default function IdentityProfileRecordEmployee({ record }: { record?: ProfileRecord }) {
    if (!record?.employee) {
        return <TableEmptyValue />;
    }

    return <span className="text-primary">{record.employee.email || `Medewerker[${record.employee.id}]`}</span>;
}
