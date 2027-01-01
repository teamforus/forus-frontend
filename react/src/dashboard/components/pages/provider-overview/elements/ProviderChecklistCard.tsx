import React, { useCallback, useState } from 'react';
import classNames from 'classnames';
import Organization from '../../../../props/models/Organization';
import ProviderChecklist, {
    ProviderChecklistStep,
    ProviderChecklistStepKey,
} from '../../../../props/models/ProviderChecklist';
import StateNavLink from '../../../../modules/state_router/StateNavLink';
import { DashboardRoutes } from '../../../../modules/state_router/RouterBuilder';
import useOpenModal from '../../../../hooks/useOpenModal';
import ModalProviderAppDownload from '../../../modals/ModalProviderAppDownload';

const stepIcons: Record<ProviderChecklistStepKey, string> = {
    organization: 'mdi-city',
    offices: 'mdi-map-marker',
    employees: 'mdi-account-group',
    products: 'mdi-storefront-outline',
    app: 'mdi-download',
    funds: 'mdi-bank',
    fund_products: 'mdi-storefront-outline',
};

const stepRoutes: Record<Exclude<ProviderChecklistStepKey, 'app'>, DashboardRoutes> = {
    organization: DashboardRoutes.ORGANIZATION_EDIT,
    offices: DashboardRoutes.OFFICE_CREATE,
    employees: DashboardRoutes.EMPLOYEES,
    products: DashboardRoutes.PRODUCT_CREATE,
    funds: DashboardRoutes.PROVIDER_FUNDS,
    fund_products: DashboardRoutes.PRODUCT_CREATE,
};

const getStepRoute = (step: ProviderChecklistStep) => {
    // the only thing left is to add photos to the existing products
    if (step.key === 'products' && step.done > 0 && step.done < step.total) {
        return DashboardRoutes.PRODUCTS;
    }

    return stepRoutes[step.key];
};

export default function ProviderChecklistCard({
    checklist,
    organization,
    productHardLimitReached,
    onChange,
}: {
    checklist: ProviderChecklist;
    organization: Organization;
    productHardLimitReached: boolean;
    onChange: () => void;
}) {
    const openModal = useOpenModal();

    const [toggled, setToggled] = useState<boolean>(null);
    const [toggledSteps, setToggledSteps] = useState<Partial<Record<ProviderChecklistStepKey, boolean>>>({});

    const checklistExpanded = toggled ?? checklist.done < checklist.total;

    const openAppModal = useCallback(() => {
        openModal((modal) => (
            <ModalProviderAppDownload modal={modal} organization={organization} onAccepted={onChange} />
        ));
    }, [openModal, organization, onChange]);

    return (
        <div className="card">
            <div className="card-section">
                <div className="block block-provider-checklist">
                    <button
                        type="button"
                        className="checklist-header"
                        aria-expanded={checklistExpanded}
                        aria-controls={checklistExpanded ? 'provider_checklist_content' : undefined}
                        onClick={() => setToggled(!checklistExpanded)}>
                        <span className="checklist-title">
                            Vliegende start checklist
                            <span className="checklist-percentage">{checklist.percentage}%</span>
                        </span>
                        <em
                            className={classNames('mdi', checklistExpanded ? 'mdi-chevron-down' : 'mdi-chevron-right')}
                        />
                    </button>

                    {checklistExpanded && (
                        <div className="checklist-content" id="provider_checklist_content">
                            <div
                                className="checklist-progress"
                                role="progressbar"
                                aria-label="Voortgang van de checklist"
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={checklist.percentage}>
                                <div
                                    className="checklist-progress-value"
                                    style={{ width: `${checklist.percentage}%` }}
                                />
                            </div>

                            {checklist.steps.map((step) => {
                                const done = step.done === step.total;
                                const expanded = toggledSteps[step.key] ?? !done;
                                const route = step.key === 'app' ? null : getStepRoute(step);
                                const disabled = route === DashboardRoutes.PRODUCT_CREATE && productHardLimitReached;
                                const pointsId = `provider_checklist_${step.key}`;

                                const buttonClassName = classNames(
                                    'button',
                                    'button-sm',
                                    done ? 'button-default' : 'button-primary',
                                    disabled && 'disabled',
                                );

                                return (
                                    <div
                                        key={step.key}
                                        className={classNames('checklist-step', done && 'checklist-step-done')}>
                                        <em className={classNames('mdi', stepIcons[step.key], 'checklist-step-icon')} />

                                        <div className="checklist-step-content">
                                            <div className="checklist-step-header">
                                                <span className="checklist-step-title">{step.title}</span>
                                                <span className="checklist-step-count">
                                                    ({step.done}/{step.total})
                                                </span>
                                                {done && (
                                                    <em
                                                        className="mdi mdi-check-circle checklist-check"
                                                        role="img"
                                                        aria-label="Voltooid"
                                                    />
                                                )}
                                            </div>

                                            {(!done || expanded) && (
                                                <div className="checklist-step-description">{step.description}</div>
                                            )}

                                            {expanded && (
                                                <ul className="checklist-points" id={pointsId}>
                                                    {step.points.map((point) => (
                                                        <li
                                                            key={point.key}
                                                            className={classNames(
                                                                'checklist-point',
                                                                point.done && 'checklist-point-done',
                                                            )}>
                                                            <em
                                                                className={classNames(
                                                                    'mdi',
                                                                    point.done
                                                                        ? 'mdi-check-circle checklist-check'
                                                                        : 'mdi-circle-outline',
                                                                )}
                                                                role="img"
                                                                aria-label={
                                                                    point.done ? 'Voltooid' : 'Nog niet voltooid'
                                                                }
                                                            />
                                                            <span className="checklist-point-title">{point.title}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>

                                        <div className="checklist-step-actions">
                                            {route ? (
                                                <StateNavLink
                                                    name={route}
                                                    params={{ organizationId: organization.id }}
                                                    className={buttonClassName}
                                                    disabled={disabled}>
                                                    {step.button}
                                                </StateNavLink>
                                            ) : (
                                                <button
                                                    type="button"
                                                    className={buttonClassName}
                                                    onClick={openAppModal}>
                                                    {step.button}
                                                </button>
                                            )}

                                            <button
                                                type="button"
                                                className="checklist-step-toggle"
                                                aria-expanded={expanded}
                                                aria-controls={expanded ? pointsId : undefined}
                                                aria-label={`${expanded ? 'Verberg' : 'Toon'} details: ${step.title}`}
                                                onClick={() =>
                                                    setToggledSteps((toggled) => ({
                                                        ...toggled,
                                                        [step.key]: !expanded,
                                                    }))
                                                }>
                                                <em
                                                    className={classNames(
                                                        'mdi',
                                                        expanded ? 'mdi-chevron-down' : 'mdi-chevron-right',
                                                    )}
                                                />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
