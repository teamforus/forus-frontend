import React, { Fragment, useCallback, useEffect, useState } from 'react';
import useActiveOrganization from '../../../hooks/useActiveOrganization';
import LoadingCard from '../../elements/loading-card/LoadingCard';
import usePushSuccess from '../../../hooks/usePushSuccess';
import useSetProgress from '../../../hooks/useSetProgress';
import { PaginationData, ResponseError } from '../../../props/ApiResponses';
import useImplementationService from '../../../services/ImplementationService';
import Implementation from '../../../props/models/Implementation';
import usePaginatorService from '../../../modules/paginator/services/usePaginatorService';
import useOpenModal from '../../../hooks/useOpenModal';
import ModalDangerZone from '../../modals/ModalDangerZone';
import useImplementationSocialMediaService from '../../../services/ImplementationSocialMediaService';
import ModalSocialMediaEdit from '../../modals/ModalSocialMediaEdit';
import ImplementationSocialMedia from '../../../props/models/ImplementationSocialMedia';
import { useNavigateState } from '../../../modules/state_router/Router';
import useTranslate from '../../../hooks/useTranslate';
import useFilterNext from '../../../modules/filter_next/useFilterNext';
import { NumberParam } from 'use-query-params';
import { useParams } from 'react-router';
import usePushApiError from '../../../hooks/usePushApiError';
import SocialMediaIcon from '../../elements/social-media-icon/SocialMediaIcon';
import TableRowActions from '../../elements/tables/TableRowActions';
import ImplementationsRootBreadcrumbs from '../implementations/elements/ImplementationsRootBreadcrumbs';
import { DashboardRoutes } from '../../../modules/state_router/RouterBuilder';
import LoaderTableCard from '../../elements/loader-table-card/LoaderTableCard';
import useLatestRequestWithProgress from '../../../hooks/useLatestRequestWithProgress';

export default function ImplementationSocialMediaLinks() {
    const { id } = useParams();

    const translate = useTranslate();
    const pushSuccess = usePushSuccess();
    const setProgress = useSetProgress();
    const pushApiError = usePushApiError();
    const runLatestRequest = useLatestRequestWithProgress();
    const navigateState = useNavigateState();
    const openModal = useOpenModal();
    const activeOrganization = useActiveOrganization();

    const paginatorService = usePaginatorService();
    const implementationService = useImplementationService();
    const implementationSocialMediaService = useImplementationSocialMediaService();

    const [paginatorKey] = useState('implementations_social_media');
    const [implementation, setImplementation] = useState<Implementation>(null);
    const [socialMedias, setSocialMedias] = useState<PaginationData<ImplementationSocialMedia>>(null);

    const [filterValues, filterActiveValues, filterUpdate] = useFilterNext<{
        page?: number;
        per_page?: number;
    }>(
        {
            page: 1,
            per_page: paginatorService.getPerPage(paginatorKey),
        },
        {
            queryParams: { page: NumberParam, per_page: NumberParam },
            queryParamsRemoveDefault: true,
        },
    );

    const fetchImplementation = useCallback(() => {
        implementationService
            .read(activeOrganization.id, parseInt(id))
            .then((res) => setImplementation(res.data.data))
            .catch((err: ResponseError) => {
                if (err.status === 403) {
                    return navigateState(DashboardRoutes.IMPLEMENTATIONS, { organizationId: activeOrganization.id });
                }

                pushApiError(err);
            });
    }, [implementationService, activeOrganization.id, id, pushApiError, navigateState]);

    const fetchSocialMedias = useCallback(() => {
        if (implementation) {
            runLatestRequest(
                (config) =>
                    implementationSocialMediaService.list(
                        activeOrganization.id,
                        implementation.id,
                        filterActiveValues,
                        config,
                    ),
                {
                    onSuccess: (res) => setSocialMedias(res.data),
                    onError: pushApiError,
                },
            );
        }
    }, [
        activeOrganization.id,
        filterActiveValues,
        implementation,
        implementationSocialMediaService,
        pushApiError,
        runLatestRequest,
    ]);

    const editSocialMedia = useCallback(
        (socialMedia = null) => {
            openModal((modal) => (
                <ModalSocialMediaEdit
                    modal={modal}
                    organization={activeOrganization}
                    implementation={implementation}
                    socialMedia={socialMedia}
                    usedTypes={socialMedias?.data?.map((socialMedia) => socialMedia.type)}
                    onSubmit={() => fetchSocialMedias()}
                />
            ));
        },
        [activeOrganization, fetchSocialMedias, implementation, openModal, socialMedias?.data],
    );

    const deleteSocialMedia = useCallback(
        (socialMedia = null) => {
            openModal((modal) => (
                <ModalDangerZone
                    modal={modal}
                    title={translate('modals.danger_zone.remove_implementation_social_media.title')}
                    description={translate('modals.danger_zone.remove_implementation_social_media.description')}
                    buttonCancel={{
                        text: translate('modals.danger_zone.remove_implementation_social_media.buttons.cancel'),
                        onClick: () => modal.close(),
                    }}
                    buttonSubmit={{
                        text: translate('modals.danger_zone.remove_implementation_social_media.buttons.confirm'),
                        onClick: () => {
                            modal.close();
                            setProgress(0);

                            implementationSocialMediaService
                                .destroy(activeOrganization.id, implementation.id, socialMedia.id)
                                .then(() => {
                                    pushSuccess('Opgeslagen!');
                                    fetchSocialMedias();
                                })
                                .catch(pushApiError)
                                .finally(() => {
                                    setProgress(100);
                                });
                        },
                    }}
                />
            ));
        },
        [
            openModal,
            translate,
            setProgress,
            implementationSocialMediaService,
            activeOrganization?.id,
            implementation?.id,
            pushSuccess,
            fetchSocialMedias,
            pushApiError,
        ],
    );

    useEffect(() => fetchImplementation(), [fetchImplementation]);
    useEffect(() => fetchSocialMedias(), [fetchSocialMedias]);

    if (!socialMedias) {
        return <LoadingCard />;
    }

    return (
        <Fragment>
            <div className="block block-breadcrumbs">
                <ImplementationsRootBreadcrumbs implementation={implementation} />
                <div className="breadcrumb-item active">{translate('implementation_edit.labels.cms_media_links')}</div>
            </div>

            <div className="card">
                <div className="card-header">
                    <div className="flex flex-grow card-title">
                        <div className="card-title">{`${translate('implementation_edit.labels.cms_media_links')} (${socialMedias?.meta?.total})`}</div>
                    </div>
                    <div className="card-header-filters">
                        <div className="block block-inline-filters">
                            <a
                                className="button button-primary button-sm"
                                onClick={() => editSocialMedia()}
                                id="add_social_media">
                                <em className="mdi mdi-plus-circle icon-start" />
                                Toevoegen
                            </a>
                        </div>
                    </div>
                </div>

                <LoaderTableCard
                    empty={socialMedias?.meta?.total == 0}
                    emptyTitle={'Er zijn momenteel geen socialmediakanalen.'}
                    columns={implementationService.getSocialMediaColumns()}
                    paginator={{ key: paginatorKey, data: socialMedias, filterValues, filterUpdate }}>
                    {socialMedias?.data?.map((socialMedia) => (
                        <tr key={socialMedia.id}>
                            <td className="td-narrow">
                                <div className="td-icon text-dark">
                                    <SocialMediaIcon type={socialMedia.type} />
                                </div>
                            </td>
                            <td>{socialMedia.type_locale}</td>
                            <td>{socialMedia.url}</td>
                            <td>{socialMedia.title || '-'}</td>

                            <td className={'table-td-actions text-right'}>
                                <TableRowActions
                                    content={({ close }) => (
                                        <div className="dropdown dropdown-actions">
                                            <a className="dropdown-item" onClick={() => editSocialMedia(socialMedia)}>
                                                <em className="mdi mdi-pen icon-start" />
                                                Bewerken
                                            </a>

                                            <a
                                                className="dropdown-item"
                                                onClick={() => {
                                                    deleteSocialMedia(socialMedia);
                                                    close();
                                                }}>
                                                <em className="icon-start mdi mdi-delete" />
                                                Verwijderen
                                            </a>
                                        </div>
                                    )}
                                />
                            </td>
                        </tr>
                    ))}
                </LoaderTableCard>
            </div>
        </Fragment>
    );
}
