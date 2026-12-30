import React, { useMemo } from 'react';
import { ModalState } from '../../../../modules/modals/context/ModalContext';
import classNames from 'classnames';
import FormGroup from '../../../elements/forms/elements/FormGroup';
import SelectControl from '../../../elements/select-control/SelectControl';
import useFormBuilder from '../../../../hooks/useFormBuilder';
import CheckboxControl from '../../../elements/forms/controls/CheckboxControl';
import FundRequest, { FundRequestFormula } from '../../../../props/models/FundRequest';
import { ModalButton } from '../../../modals/elements/ModalButton';
import { strLimit } from '../../../../helpers/string';
import Organization from '../../../../props/models/Organization';
import {
    FundRequestApprovalPayload,
    useFundRequestValidatorService,
} from '../../../../services/FundRequestValidatorService';
import { ResponseError } from '../../../../props/ApiResponses';
import useTranslate from '../../../../hooks/useTranslate';
import useFundRequestProfileCopy from '../../../../hooks/fund-requests/useFundRequestProfileCopy';
import FundRequestProfileCopyPreview from './elements/FundRequestProfileCopyPreview';
import InfoBox from '../../../elements/info-box/InfoBox';
import Modal from '../../../modals/elements/Modal';

type AmountType = 'formula' | 'custom' | 'predefined';

export default function ModalFundRequestApproveForm({
    modal,
    onDone,
    onError,
    formula,
    fundRequest,
    activeOrganization,
}: {
    modal: ModalState;
    onDone?: () => void;
    onError?: (err: ResponseError) => void;
    formula: FundRequestFormula;
    fundRequest: FundRequest;
    activeOrganization: Organization;
}) {
    const translate = useTranslate();

    const fundRequestService = useFundRequestValidatorService();

    const amountOptions = useMemo(() => {
        return [
            fundRequest?.fund?.allow_custom_amounts_validator ? { key: 'custom', name: 'Vrij bedrag' } : null,
            fundRequest?.fund?.allow_preset_amounts_validator && fundRequest.fund?.amount_presets.length > 0
                ? { key: 'predefined', name: 'Vaste bedragen op basis van categorieën' }
                : null,
        ].filter((option) => option) as Array<{ key: AmountType; name: string }>;
    }, [fundRequest]);

    const amountValueOptions = useMemo(() => {
        const options = fundRequest?.fund?.allow_preset_amounts_validator ? fundRequest.fund?.amount_presets : [];

        return options.map((item) => ({
            ...item,
            label: `${item.name} ${item.amount_locale}`,
        }));
    }, [fundRequest]);

    const { canCopyToProfile, copyToProfile, setCopyToProfile, preview, previewLoading, profileCopyReady, closeModal } =
        useFundRequestProfileCopy(activeOrganization, fundRequest, modal);

    const form = useFormBuilder<FundRequestApprovalPayload & { type: AmountType }>(
        {
            type: formula?.items?.length > 0 ? 'formula' : amountOptions[0]?.key,
            amount: null,
            note: null,
            fund_amount_preset_id: amountValueOptions[0]?.id,
        },
        ({ type, amount, fund_amount_preset_id, note }) => {
            modal.setProcessing(true);

            fundRequestService
                .approve(activeOrganization.id, fundRequest?.id, {
                    ...(type === 'formula' ? { note } : {}),
                    ...(type === 'predefined' ? { fund_amount_preset_id, note } : {}),
                    ...(type === 'custom' ? { amount, note } : {}),
                    copy_to_profile: copyToProfile,
                })
                .then(() => {
                    modal.setProcessing(false);
                    closeModal();
                    onDone?.();
                })
                .catch((err: ResponseError) => {
                    modal.setProcessing(false);

                    if (err.data.errors) {
                        form.setErrors(err.data.errors);
                        form.setIsLocked(false);
                    } else {
                        closeModal();
                        onError?.(err);
                    }
                });
        },
    );

    return (
        <Modal
            modal={{ ...modal, close: closeModal }}
            size="lg"
            dusk="modalApproveFundRequest"
            processing={Boolean(modal.processing)}
            onSubmit={(event) => {
                if (modal.processing || !profileCopyReady) {
                    event.preventDefault();
                    return;
                }

                form.submit(event);
            }}
            head={
                <>
                    <div className="modal-close mdi mdi-close" onClick={closeModal} data-dusk="closeBtn" />
                    <div className="modal-header">
                        <div className="modal-title">Aanvraag keuren en te ontvangen zaken vaststellen</div>
                    </div>
                </>
            }
            footerClassName="flex-horizontal flex-center"
            footer={
                <div className="button-groups">
                    <ModalButton
                        button={{ onClick: closeModal }}
                        disabled={modal.processing}
                        text="Sluiten"
                        type="default"
                    />
                    <button
                        type="submit"
                        disabled={modal.processing || !profileCopyReady}
                        className={'button button-primary'}
                        data-dusk="submitBtn">
                        Bevestigen
                    </button>
                </div>
            }>
            <div className="block block-approve-fund-request">
                <div className="approve-request-title">
                    Weet u zeker dat u de gegevens wilt goedkeuren en dat de uit te keren tegoeden en betalingen correct
                    zijn?
                    <div className="approve-request-description">
                        Een beoordeling kan niet ongedaan worden gemaakt en de aanvrager ontvangt bericht over het
                        besluit.
                    </div>
                </div>

                {formula && [...formula.items, ...formula.products].length > 0 && (
                    <div className="approve-request-formula">
                        <div className="approve-request-formula-header">Rekenregels</div>
                        <div className="approve-request-formula-body">
                            <div className="table-wrapper">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Soort</th>
                                            <th>Type</th>
                                            <th>Ontvangt</th>
                                            <th>Aantal</th>
                                            <th className={'text-right'}>Resultaat</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {[...formula.items, ...formula.products].map((item, index) => (
                                            <tr key={index}>
                                                <td>{item.record}</td>
                                                <td>{item.type}</td>
                                                <td title={item.value}>{strLimit(item.value)}</td>
                                                <td>{item.count}</td>
                                                <td className={'text-right'} title={item.total}>
                                                    {strLimit(item.total)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="approve-request-formula-footer">
                            {formula.products.length > 0 && (
                                <div className="approve-request-formula-totals">
                                    <div className="approve-request-formula-totals-label">Totaal aantal tegoeden</div>

                                    <div
                                        className={classNames(
                                            'approve-request-formula-totals-value',
                                            form.values.type !== 'formula' && 'text-line-through text-muted',
                                        )}>
                                        {formula.total_products}
                                    </div>
                                </div>
                            )}

                            <div className="approve-request-formula-totals">
                                <div className="approve-request-formula-totals-label">
                                    {amountOptions?.length > 0 && (
                                        <CheckboxControl
                                            dusk="toggleRequestAmountType"
                                            className={classNames(
                                                'checkbox-narrow',
                                                'approve-request-formula-totals-checkbox',
                                            )}
                                            checked={form.values.type === 'formula'}
                                            onChange={(e) => {
                                                form.update({
                                                    type: e.target.checked ? 'formula' : amountOptions?.[0]?.key,
                                                });
                                            }}
                                            title={'Gebruik de berekende uitkomst op basis van de rekenregels.'}
                                        />
                                    )}
                                </div>

                                <div
                                    className={classNames(
                                        'approve-request-formula-totals-value',
                                        form.values.type !== 'formula' && 'text-line-through text-muted',
                                    )}>
                                    {formula.total_amount}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <div className="form flex flex-vertical flex-gap">
                    {form.values.type !== 'formula' && (
                        <div className="row">
                            {amountOptions.length > 1 && (
                                <div className="col col-xs-12 col-lg-6">
                                    <FormGroup
                                        label={'Toewijzingsmethode'}
                                        error={form.errors.type}
                                        input={(id) => (
                                            <SelectControl
                                                id={id}
                                                propKey={'key'}
                                                propValue={'name'}
                                                options={amountOptions}
                                                value={form.values.type}
                                                dusk="amountOptionsSelect"
                                                onChange={(type: AmountType) => form.update({ type })}
                                            />
                                        )}
                                    />
                                </div>
                            )}

                            <div
                                className={classNames(
                                    'col col-xs-12',
                                    amountOptions.length > 1 ? 'col-lg-6' : 'col-lg-12',
                                )}>
                                <FormGroup
                                    label={form.values.type === 'predefined' ? 'Categorie en bedrag' : 'Vrij bedrag'}
                                    error={form.errors.fund_amount_preset_id || form.errors.amount}
                                    input={(id) =>
                                        form.values.type === 'predefined' ? (
                                            <SelectControl
                                                id={id}
                                                propKey={'id'}
                                                propValue={'label'}
                                                options={amountValueOptions}
                                                value={form.values.fund_amount_preset_id}
                                                dusk="amountValueOptionsSelect"
                                                onChange={(amount_option_id: number) => {
                                                    form.update({
                                                        fund_amount_preset_id: amount_option_id,
                                                    });
                                                }}
                                            />
                                        ) : (
                                            <input
                                                id={id}
                                                type={'number'}
                                                className="form-control"
                                                placeholder={'Amount'}
                                                value={form.values.amount || ''}
                                                step=".01"
                                                min={fundRequest.fund.custom_amount_min}
                                                max={fundRequest.fund.custom_amount_max}
                                                data-dusk="amountCustomInput"
                                                onChange={(e) => form.update({ amount: e.target.value })}
                                            />
                                        )
                                    }
                                />
                            </div>
                        </div>
                    )}

                    <InfoBox>
                        <p>
                            Door middel van de bovenstaande instelling kunnen de uit te keren bedragen en/of tegoeden
                            worden vastgesteld.
                        </p>
                    </InfoBox>

                    <FormGroup
                        label={'Voeg een notitie toe'}
                        input={(id) => (
                            <textarea
                                id={id}
                                value={form.values.note || ''}
                                placeholder={'Notitie'}
                                className={'form-control'}
                                onChange={(e) => form.update({ note: e.target.value })}
                            />
                        )}
                    />

                    {canCopyToProfile && (
                        <FormGroup
                            error={Object.entries(form.errors)
                                .filter(([key]) => key === 'copy_to_profile' || key.startsWith('records.'))
                                .flatMap(([, errors]) => errors)}
                            input={(id) => (
                                <CheckboxControl
                                    id={id}
                                    checked={copyToProfile}
                                    disabled={modal.processing}
                                    dusk="copyToProfile"
                                    narrow={true}
                                    onChange={(_, checked) => setCopyToProfile(checked)}
                                    title={translate('validation_request_details.labels.copy_to_profile')}
                                />
                            )}
                        />
                    )}
                </div>

                {canCopyToProfile && (
                    <FundRequestProfileCopyPreview enabled={copyToProfile} loading={previewLoading} preview={preview} />
                )}
            </div>
        </Modal>
    );
}
