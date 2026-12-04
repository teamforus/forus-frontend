import React, { ReactNode } from 'react';
import TableTopScroller from '../../../elements/tables/TableTopScroller';
import useConfigurableTable from '../../vouchers/hooks/useConfigurableTable';
import useSponsorIdentitiesService from '../../../../services/SponsorIdentitesService';

export default function IdentityProfileRecordsTable({ children }: { children: ReactNode | ReactNode[] }) {
    const sponsorIdentitiesService = useSponsorIdentitiesService();

    const { headElement, configsElement } = useConfigurableTable(sponsorIdentitiesService.getProfileRecordColumns());

    return (
        <div className="card-section">
            <div className="card-block card-block-table">
                {configsElement}

                <TableTopScroller>
                    <table className="table">
                        {headElement}
                        {children}
                    </table>
                </TableTopScroller>
            </div>
        </div>
    );
}
