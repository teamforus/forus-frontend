import React, { useState } from 'react';
import { ModalState } from '../../modules/modals/context/ModalContext';
import Organization from '../../props/models/Organization';
import Reservation from '../../props/models/Reservation';
import useFormBuilder from '../../hooks/useFormBuilder';
import useVoucherService from '../../services/VoucherService';
import { useHelperService } from '../../services/HelperService';
import useProductReservationService from '../../services/ProductReservationService';
import FormError from '../elements/forms/errors/FormError';
import SelectControl from '../elements/select-control/SelectControl';
import FormGroupInfo from '../elements/forms/elements/FormGroupInfo';
import useTranslate from '../../hooks/useTranslate';
import classNames from 'classnames';
import TranslateHtml from '../elements/translate-html/TranslateHtml';
import InfoBox from '../elements/info-box/InfoBox';
import type { ProductPaymentSource } from '../../props/models/ProductPayment';

interface ProductOption {
    id: number | null;
    name: string;
    price_locale: string | null;
    payment_source?: ProductPaymentSource;
    acceptable?: boolean;
    checkout_price_required?: boolean;
    price_user_locale?: string;
}

export default function ModalReservationCreate({
    modal,
    className,
    onCreated,
    organization,
}: {
    modal: ModalState;
    className?: string;
    onCreated: (reservation: Reservation) => void;
    organization: Organization;
}) {
    const translate = useTranslate();
    const helperService = useHelperService();
    const voucherService = useVoucherService();
    const productReservationService = useProductReservationService();

    const [step, setStep] = useState<'voucher' | 'product' | 'overview'>('voucher');
    const [products, setProducts] = useState<ProductOption[]>(null);

    const formVouchers = useFormBuilder({ number: '' }, (values) => {
        const number = values.number.trim().replace(/-/g, '');

        if (!organization.reservations_enabled) {
            formVouchers.setIsLocked(false);

            return formVouchers.setErrors({
                number: 'Uw organisatie mag geen reserveringen aanmaken. Neem contact op met support!',
            });
        }

        return helperService
            .recursiveLeach((page) =>
                voucherService.readProviderProducts(number || 'null', {
                    organization_id: organization.id,
                    per_page: 100,
                    reservable: 1,
                    page,
                }),
            )
            .then((products) => {
                if (products.length === 0) {
                    return formVouchers.setErrors({
                        number: [translate('modals.modal_product_voucher_create.errors.title.no_products')],
                    });
                }

                if (!products.some((item) => item.id === formProducts.values.product_id)) {
                    formProducts.update({ product_id: null });
                }

                setProducts([{ id: null, name: 'Select product...', price_locale: null }, ...products]);
                setStep('product');
            })
            .catch((res) => {
                const { errors, message } = res.data;
                formVouchers.setErrors({ number: errors?.number || errors?.organization_id || [message] });
            })
            .finally(() => formVouchers.setIsLocked(false));
    });

    const formProducts = useFormBuilder(
        {
            note: '',
            product_id: null,
        },
        (values) => {
            if (!selectedProduct?.acceptable) {
                formProducts.setIsLocked(false);

                return;
            }

            const data = { ...values, number: formVouchers.values.number.trim().replace(/-/g, '') };

            productReservationService
                .store(organization.id, data)
                .then((res) => {
                    onCreated(res.data.data);
                    modal.close();
                })
                .catch((res) => {
                    const { errors, message } = res.data;

                    formProducts.setErrors({
                        product_id: errors ? errors.product_id || errors.number : [message],
                        note: errors?.note,
                    });
                    setStep('product');
                })
                .finally(() => formProducts.setIsLocked(false));
        },
    );

    const selectedProduct = products?.find((item) => item.id !== null && item.id === formProducts.values.product_id);
    const showExternalAmount =
        selectedProduct?.payment_source === 'external' && !selectedProduct.checkout_price_required;

    return (
        <div
            className={classNames(
                'modal',
                'modal-animated',
                'modal-reservation-create',
                modal.loading && 'modal-loading',
                className,
            )}>
            <div className="modal-backdrop" onClick={modal.close} />
            {step === 'voucher' && (
                <form className="modal-window form" onSubmit={formVouchers.submit}>
                    <div className="modal-close mdi mdi-close" onClick={modal.close} />
                    <div className="modal-header">Reservering aanmaken</div>
                    <div className="modal-body modal-body-visible">
                        <div className="modal-section">
                            <div className="modal-text text-center">
                                Vul het pasnummer van de klant in. Vraag de klant naar de <br />
                                persoonlijke 12-cijferige code die op de pas staat.
                            </div>
                            <div className="row">
                                <div className="col col-xs-12 col-sm-10 col-xs-offset-0 col-sm-offset-1">
                                    <div className="form-group">
                                        <label className="form-label form-label-required">Pasnummer</label>
                                        <input
                                            className="form-control"
                                            type="text"
                                            placeholder="Nummer"
                                            value={formVouchers.values.number || ''}
                                            onChange={(e) => formVouchers.update({ number: e.target.value })}
                                            step={1}
                                            min={1}
                                        />
                                        <FormError error={formVouchers.errors.number} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="modal-footer text-center">
                        <button className="button button-default" type="button" onClick={() => modal.close()}>
                            {translate('modals.modal_voucher_create.buttons.cancel')}
                        </button>
                        <button className="button button-primary" type="submit">
                            {translate('modals.modal_voucher_create.buttons.submit')}
                        </button>
                    </div>
                </form>
            )}
            {step === 'product' && (
                <form
                    className="modal-window form"
                    onSubmit={(e) => {
                        e.preventDefault();

                        if (selectedProduct) {
                            setStep('overview');
                        }
                    }}>
                    <div className="modal-close mdi mdi-close" onClick={modal.close} />
                    <div className="modal-header">Aanbieding selecteren</div>
                    <div className="modal-body modal-body-visible">
                        <div className="modal-section">
                            <div className="modal-text text-center">
                                Kies het aanbod waarvoor u de reservering wilt aanmaken. <br />
                                De notitie wordt toegevoegd aan het transactieoverzicht.
                            </div>
                            <div className="row">
                                <div className="col col-xs-12 col-sm-10 col-xs-offset-0 col-sm-offset-1">
                                    <div className="form-group">
                                        <label className="form-label">Aanbod</label>

                                        <FormGroupInfo
                                            info={<TranslateHtml i18n={'reservation_create.tooltips.product'} />}>
                                            <SelectControl
                                                propKey={'id'}
                                                options={products}
                                                value={formProducts.values.product_id}
                                                onChange={(product_id: number | null) =>
                                                    formProducts.update({ product_id })
                                                }
                                            />
                                        </FormGroupInfo>

                                        <FormError error={formProducts.errors.product_id} />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label form-label-required">Notitie</label>
                                        <textarea
                                            className="form-control"
                                            placeholder="Notitie"
                                            value={formProducts.values.note}
                                            onChange={(e) => formProducts.update({ note: e.target.value })}
                                        />
                                        <FormError error={formProducts.errors.note} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="modal-footer text-center">
                        <button className="button button-default" type="button" onClick={() => setStep('voucher')}>
                            Annuleren
                        </button>
                        <button className="button button-primary" type="submit" disabled={!selectedProduct}>
                            Bevestigen
                        </button>
                    </div>
                </form>
            )}
            {step === 'overview' && (
                <form className="modal-window form" onSubmit={formProducts.submit}>
                    <div className="modal-close mdi mdi-close" onClick={modal.close} />
                    <div className="modal-header">Aanbieding selecteren</div>
                    <div className="modal-body modal-body-visible">
                        <div className="modal-section">
                            <div className="modal-text text-center">
                                Controleer of u de juiste gegevens heeft ingevuld. Na bevestiging wordt de reservering
                                aangemaakt.
                            </div>

                            <div className="row">
                                <div className="col col-lg-8 col-lg-offset-2 flex flex-vertical flex-gap">
                                    {selectedProduct && !selectedProduct.acceptable && (
                                        <InfoBox type="warning" iconColor="warning" iconType="warning">
                                            {translate('components.product_payment.checkout_required')}
                                        </InfoBox>
                                    )}

                                    {selectedProduct?.checkout_price_required && selectedProduct.acceptable && (
                                        <InfoBox>{translate('components.product_payment.unpriced_discount')}</InfoBox>
                                    )}

                                    <div className="block block-compact-datalist">
                                        <div className="datalist-row">
                                            <div className="datalist-key">
                                                <strong>Pasnummer</strong>
                                            </div>
                                            <div className="datalist-value text-primary text-right">
                                                <strong>{formVouchers.values.number}</strong>
                                            </div>
                                        </div>
                                        <div className="datalist-row">
                                            <div className="datalist-key">
                                                <strong>Aanbod</strong>
                                            </div>
                                            <div className="datalist-value text-primary text-right">
                                                <strong>{selectedProduct?.name}</strong>
                                            </div>
                                        </div>
                                        <div className="datalist-row">
                                            <div className="datalist-key">
                                                <strong>Bedrag</strong>
                                            </div>
                                            <div className="datalist-value text-primary text-right">
                                                <strong>{selectedProduct?.price_locale}</strong>
                                            </div>
                                        </div>
                                        <div className="datalist-row">
                                            <div className="datalist-key">
                                                <strong>{translate('components.product_payment.source')}</strong>
                                            </div>
                                            <div className="datalist-value text-primary text-right">
                                                <strong>
                                                    {translate(
                                                        `components.product_payment.${selectedProduct?.payment_source}`,
                                                    )}
                                                </strong>
                                            </div>
                                        </div>

                                        {showExternalAmount && (
                                            <div className="datalist-row">
                                                <div className="datalist-key">
                                                    <strong>
                                                        {translate('components.product_payment.external_amount')}
                                                    </strong>
                                                </div>

                                                <div className="datalist-value text-primary text-right">
                                                    <strong>{selectedProduct.price_user_locale}</strong>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="modal-footer text-center">
                        <button className="button button-default" type={'button'} onClick={() => setStep('product')}>
                            Annuleren
                        </button>
                        <button className="button button-primary" type="submit" disabled={!selectedProduct?.acceptable}>
                            Bevestigen
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}
