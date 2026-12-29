import React, { useEffect, useRef } from 'react';
import classNames from 'classnames';
import TranslateHtml from '../../../../../dashboard/components/elements/translate-html/TranslateHtml';
import useTranslate from '../../../../../dashboard/hooks/useTranslate';
import useAppConfigs from '../../../../hooks/useAppConfigs';
import type Product from '../../../../props/models/Product';
import type { ProductReservationVoucherOption } from '../../../../props/models/ProductReservationOptions';
import BlockProgressSteps from '../../../elements/block-progress-steps/BlockProgressSteps';
import { cancellationDays, Step } from '../helpers/reservationSteps';

export default function ReservationStepHeader({
    step,
    steps,
    product,
    vouchers = [],
    shared = false,
    blocked = false,
    children,
}: {
    step: Step;
    steps: Step[];
    product: Product;
    vouchers?: ProductReservationVoucherOption[];
    shared?: boolean;
    blocked?: boolean;
    children?: React.ReactNode;
}) {
    const translate = useTranslate();
    const formal = useAppConfigs().communication_type === 'formal';

    const heading = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        heading.current.closest('.modal-body').scrollTop = 0;
        heading.current.focus({ preventScroll: true });
    }, [step]);

    let days: number;
    let title: string;
    let privacyNotice: string;
    let description: React.ReactNode;

    switch (step) {
        case Step.Email:
            title = translate('modal_reserve_product.email_setup_title');
            description = translate('modal_reserve_product.email_setup_description');
            break;

        case Step.Pass:
            title = translate('modal_reserve_product.choose_pass');

            description = children
                ? translate('modal_reserve_product.choose_pass_or_voucher')
                : translate('modal_reserve_product.choose_pass_description');
            break;

        case Step.Voucher: {
            const viaPass = steps.includes(Step.Pass);
            const fund = product.funds.find((item) => item.id === vouchers[0]?.fund_id);
            const singleFund = fund && vouchers.every((voucher) => voucher.fund_id === fund.id);

            title = vouchers.every((voucher) => voucher.quote.payment_source === 'voucher')
                ? translate('modal_reserve_product.choose_credit')
                : translate('product_payment.choose_voucher');

            if (singleFund && !viaPass && !children) {
                description = (
                    <TranslateHtml
                        i18n={
                            formal
                                ? 'modal_reserve_product.description_formal'
                                : 'modal_reserve_product.description_informal'
                        }
                        values={{ fund: fund.name }}
                    />
                );
            } else {
                if (!viaPass) {
                    description = children
                        ? translate('modal_reserve_product.choose_voucher_or_pass')
                        : translate('modal_reserve_product.choose_voucher_description');
                }

                if (shared) {
                    privacyNotice = formal
                        ? translate('modal_reserve_product.shared_notice')
                        : translate('modal_reserve_product.shared_notice_informal');
                } else {
                    privacyNotice = formal
                        ? translate('modal_reserve_product.privacy_notice')
                        : translate('modal_reserve_product.privacy_notice_informal');
                }
            }

            days = cancellationDays(product, vouchers);
            break;
        }

        case Step.Selection:
            if (blocked) {
                title = translate('modal_reserve_product.reservation_blocked');
                break;
            }

            title = translate('modal_reserve_product.your_selection');
            description = translate('modal_reserve_product.selection_description');
            days = cancellationDays(product, vouchers);
            break;

        case Step.Details:
        case Step.Address:
        case Step.Notes:
            title = shared
                ? translate('modal_reserve_product.holder_details')
                : translate('modal_reserve_product.fill_notes.header.title');

            description = shared
                ? translate('modal_reserve_product.holder_description', { provider_name: product.organization.name })
                : translate('modal_reserve_product.fill_notes.header.subtitle', {
                      provider_name: product.organization.name,
                  });
            break;

        case Step.Confirm:
            title = shared
                ? translate('modal_reserve_product.shared_confirmation')
                : translate('modal_reserve_product.confirm_notes.header.title');

            description = translate('modal_reserve_product.confirm_notes.modal_section.title');
            days = cancellationDays(product, vouchers);
            break;
    }

    return (
        <div className={classNames('modal-section', children && 'modal-section-with-tabs')}>
            <h3 className="modal-section-title" tabIndex={-1} ref={heading} data-dusk={`reservationStep${Step[step]}`}>
                {title}
                {step === Step.Address && (
                    <span className="sr-only"> {translate('modal_reserve_product.fill_notes.labels.address')}</span>
                )}
                {step === Step.Notes && (
                    <span className="sr-only"> {translate('modal_reserve_product.fill_notes.labels.notes')}</span>
                )}
            </h3>

            {(description || privacyNotice) && (
                <div className="modal-section-description">
                    {description} {privacyNotice}
                </div>
            )}

            {days > 0 && (
                <div className="modal-section-description">
                    {formal
                        ? translate('modal_reserve_product.description_formal_time', { days_to_cancel: days })
                        : translate('modal_reserve_product.description_informal_time', { days_to_cancel: days })}
                </div>
            )}

            <BlockProgressSteps step={step} steps={steps} finalStep={Step.Finished} />

            {children}
        </div>
    );
}
