import React from 'react';
import classNames from 'classnames';
import useTranslate from '../../../../../../dashboard/hooks/useTranslate';
import { clickOnKeyEnter } from '../../../../../../dashboard/helpers/wcag';
import { AppConfigProp } from '../../../../../../dashboard/services/ConfigService';
import useAssetUrl from '../../../../../hooks/useAssetUrl';

export default function StartOrganizations({
    title,
    organizations,
    loading,
    authInfo,
    onSelect,
}: {
    title: string;
    organizations: AppConfigProp['digid_tvs_organizations'];
    loading: boolean;
    authInfo: React.ReactNode;
    onSelect: (organizationId: number) => void;
}) {
    const assetUrl = useAssetUrl();
    const translate = useTranslate();

    return (
        <div className="block block-auth">
            <div className="auth-wrapper">
                <h1 className="auth-title">{title}</h1>

                <div className="auth-pane">
                    <div className="auth-pane-body">
                        <div className="auth-row">
                            <div className="auth-col">
                                <h2 className="auth-text">
                                    <div className="auth-heading">{translate('auth.header.digid.description')}</div>
                                </h2>
                                <div className={classNames('auth-options', loading && 'disabled')}>
                                    {organizations?.map((organization) => (
                                        <div
                                            key={organization.id}
                                            className="auth-option"
                                            tabIndex={0}
                                            onKeyDown={clickOnKeyEnter}
                                            aria-label={organization.name}
                                            onClick={() => onSelect(organization.id)}
                                            role="button">
                                            <div className="auth-option-media">
                                                <img
                                                    className="auth-option-media-img"
                                                    src={
                                                        organization.logo_url ||
                                                        assetUrl('/assets/img/placeholders/organization-thumbnail.png')
                                                    }
                                                    alt={organization.name}
                                                />
                                            </div>
                                            <div className="auth-option-details">
                                                <div className="auth-option-title">{organization.name}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {authInfo}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
