import React from 'react';
import Voucher from '../../../../../dashboard/props/models/Voucher';
import useVoucherCard from '../hooks/useVoucherCard';
import DetailListItemProductVoucher from '../../../elements/detail-list/DetailListItemProductVoucher';
import DetailListItemTransaction from '../../../elements/detail-list/DetailListItemTransaction';

export default function VoucherTransactionsCard({ voucher }: { voucher: Voucher }) {
    const voucherCard = useVoucherCard(voucher);

    return (
        <div className="block block-detail-list">
            <div className="detail-list-items">
                {voucherCard.transactionsList?.map((transaction) =>
                    transaction.type === 'transaction' ? (
                        <DetailListItemTransaction
                            key={transaction.unique_id}
                            transaction={transaction}
                            incoming={transaction.incoming}
                            payoutNote={voucher.fund.allow_voucher_payout_note}
                        />
                    ) : (
                        <DetailListItemProductVoucher key={transaction.unique_id} transaction={transaction} />
                    ),
                )}
            </div>
        </div>
    );
}
