import React from 'react';
import Voucher from '../../../../../dashboard/props/models/Voucher';
import DetailListItemVoucherHistory from '../../../elements/detail-list/DetailListItemVoucherHistory';

export default function VoucherHistoryCard({ voucher }: { voucher: Voucher }) {
    return (
        <div className="block block-detail-list">
            <div className="detail-list-items">
                {voucher.history?.map((log) => (
                    <DetailListItemVoucherHistory key={log.id} log={log} />
                ))}
            </div>
        </div>
    );
}
