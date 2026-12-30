import React from 'react';
import useActiveOrganization from '../../../hooks/useActiveOrganization';
import useEnvData from '../../../hooks/useEnvData';
import EventLogsTable from '../../elements/tables/EventLogsTable';

const SPONSOR_LOGGABLE = [
    'fund',
    'bank_connection',
    'employees',
    'organization',
    'bi_connection',
    'implementation',
    'mollie_connection',
    'identity_provider_connection',
    'voucher_transaction_bulk',
];

const PROVIDER_LOGGABLE = ['employees', 'organization', 'mollie_connection', 'identity_provider_connection'];

export default function EventLogs() {
    const envData = useEnvData();
    const activeOrganization = useActiveOrganization();
    const isProvider = envData.client_type === 'provider';

    return (
        <EventLogsTable
            loggable={isProvider ? PROVIDER_LOGGABLE : SPONSOR_LOGGABLE}
            filterLoggable={isProvider ? PROVIDER_LOGGABLE : null}
            organization={activeOrganization}
        />
    );
}
