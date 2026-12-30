import React from 'react';
import { FundRequestProfileCopyPreview as ProfileCopyPreview } from '../../../../../props/models/FundRequest';
import useTranslate from '../../../../../hooks/useTranslate';
import InfoBox from '../../../../elements/info-box/InfoBox';
import Label from '../../../../elements/label/Label';
import LoadingCard from '../../../../elements/loading-card/LoadingCard';
import FundRequestProfileChangesTable, { actionLabels } from '../../elements/profile/FundRequestProfileChangesTable';

export default function FundRequestProfileCopyPreview({
    enabled,
    loading,
    preview,
}: {
    enabled: boolean;
    loading: boolean;
    preview: ProfileCopyPreview | null;
}) {
    const translate = useTranslate();

    if (!enabled) {
        return (
            <InfoBox>
                <p>{translate('validation_request_details.profile_copy_preview.disabled')}</p>
            </InfoBox>
        );
    }

    if (loading) {
        return <LoadingCard description={translate('validation_request_details.profile_copy_preview.loading')} />;
    }

    if (!preview) {
        return null;
    }

    return (
        <div className="flex flex-vertical flex-gap" data-dusk="fundRequestProfileCopyPreview">
            <InfoBox>
                <p>{translate('validation_request_details.profile_copy_preview.estimate')}</p>

                {preview.profile_id === null && (
                    <p>{translate('validation_request_details.profile_copy_preview.new_profile')}</p>
                )}
            </InfoBox>

            {preview.records.length > 0 ? (
                <div className="approve-request-formula">
                    <div className="approve-request-formula-header">
                        {translate('validation_request_details.profile_copy_preview.title')}
                    </div>

                    <FundRequestProfileChangesTable records={preview.records} />

                    <div className="approve-request-formula-footer">
                        <div className="approve-request-formula-totals">
                            <div className="label-group">
                                {Object.entries(actionLabels).map(([action, labelType]) => {
                                    const actionLabel = translate(
                                        `validation_request_details.profile_copy_preview.actions.${action}`,
                                    );

                                    return (
                                        <Label key={action} type={labelType}>
                                            {actionLabel}:{' '}
                                            {preview.records.filter((record) => record.action === action).length}
                                        </Label>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <InfoBox>
                    <p>{translate('validation_request_details.profile_copy_preview.empty')}</p>
                </InfoBox>
            )}
        </div>
    );
}
