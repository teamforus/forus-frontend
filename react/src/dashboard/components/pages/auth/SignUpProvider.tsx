import React, { Fragment, SubmitEvent, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import classNames from 'classnames';
import { NavLink, useNavigate } from 'react-router';
import { getStateRouteUrl } from '../../../modules/state_router/Router';
import ProgressStorage from '../../../helpers/ProgressStorage';
import useFormBuilder from '../../../hooks/useFormBuilder';
import { useIdentityService } from '../../../services/IdentityService';
import { ResponseError } from '../../../props/ApiResponses';
import { useOrganizationService } from '../../../services/OrganizationService';
import Organization from '../../../props/models/Organization';
import useAssetUrl from '../../../hooks/useAssetUrl';
import FormError from '../../elements/forms/errors/FormError';
import UIControlText from '../../elements/forms/ui-controls/UIControlText';
import UIControlCheckbox from '../../elements/forms/ui-controls/UIControlCheckbox';
import SelectControl from '../../elements/select-control/SelectControl';
import { useBusinessTypeService } from '../../../services/BusinessTypeService';
import BusinessType from '../../../props/models/BusinessType';
import EmailProviderLink from './elements/EmailProviderLink';
import PhotoSelector from '../../elements/photo-selector/PhotoSelector';
import { useMediaService } from '../../../services/MediaService';
import useOrganization from '../../../hooks/useOrganizations';
import { authContext } from '../../../contexts/AuthContext';
import SignUpProgress from './elements/SignUpProgress';
import StateNavLink from '../../../modules/state_router/StateNavLink';
import TranslateHtml from '../../elements/translate-html/TranslateHtml';
import { strLimit } from '../../../helpers/string';
import useOpenModal from '../../../hooks/useOpenModal';
import Employee from '../../../props/models/Employee';
import { useEmployeeService } from '../../../services/EmployeeService';
import ModalNotification from '../../modals/ModalNotification';
import useAuthIdentity from '../../../hooks/useAuthIdentity';
import { uniq } from 'lodash';
import useEnvData from '../../../hooks/useEnvData';
import useTranslate from '../../../hooks/useTranslate';
import SignUpFooter from '../../../../webshop/components/elements/sign-up/SignUpFooter';
import { DashboardRoutes } from '../../../modules/state_router/RouterBuilder';
import FormGroupInfo from '../../elements/forms/elements/FormGroupInfo';
import FormGroup from '../../elements/forms/elements/FormGroup';

enum Steps {
    INFO_GENERAL = 'STEP_INFO_GENERAL',
    INFO_REQUIREMENTS = 'STEP_INFO_REQUIREMENTS',
    CREATE_PROFILE = 'STEP_CREATE_PROFILE',
    SELECT_ORGANIZATION = 'STEP_SELECT_ORGANIZATION',
    ORGANIZATION_ADD = 'STEP_ORGANIZATION_ADD',
    EMPLOYEES = 'STEP_EMPLOYEES',
}

const INFO_STEPS = 2;

export default function SignUpProvider() {
    const envData = useEnvData();
    const translate = useTranslate();
    const assetUrl = useAssetUrl();
    const openModal = useOpenModal();
    const authIdentity = useAuthIdentity();

    const { token: authToken } = useContext(authContext);

    const navigate = useNavigate();
    const organizations = useOrganization();
    const mediaService = useMediaService();
    const employeesService = useEmployeeService();
    const identityService = useIdentityService();
    const organizationService = useOrganizationService();
    const businessTypeService = useBusinessTypeService();

    const [businessTypes, setBusinessTypes] = useState<Array<BusinessType>>(null);
    const [orgMediaFile, setOrgMediaFile] = useState(null);
    const [progressStorage] = useState(new ProgressStorage('validator-sign_up'));

    const [employees, setEmployees] = useState<Array<Employee>>(null);
    const [organization, setOrganization] = useState<Organization>(null);
    const [authEmailSent, setAuthEmailSent] = useState(null);
    const [organizationsList, setOrganizationsList] = useState<Array<Organization>>(null);
    const organizationVersion = useRef(0);
    const organizationId = organization?.id;

    const STEPS = useMemo<Array<Steps>>(() => {
        return [
            Steps.INFO_GENERAL,
            Steps.INFO_REQUIREMENTS,
            authToken ? null : Steps.CREATE_PROFILE,
            organizations?.length > 0 ? Steps.SELECT_ORGANIZATION : Steps.ORGANIZATION_ADD,
            Steps.EMPLOYEES,
        ].filter((step) => step);
    }, [authToken, organizations?.length]);

    const STEPS_AVAILABLE = useMemo<Array<Steps>>(() => {
        return uniq([...STEPS, Steps.SELECT_ORGANIZATION, Steps.ORGANIZATION_ADD]);
    }, [STEPS]);

    const [step, setStep] = useState<Steps>(STEPS[0]);

    const stepNumber = useMemo(() => {
        const index = STEPS.indexOf(step);

        return (index === -1 ? STEPS.indexOf(Steps.EMPLOYEES) - 1 : index) + 1;
    }, [STEPS, step]);

    const shownSteps = useMemo(() => {
        return STEPS.slice(INFO_STEPS).map((_, index) => index + 1);
    }, [STEPS]);

    const signUpForm = useFormBuilder(
        {
            email: '',
            target: 'newSignup',
            confirm: true,
        },
        (values) => {
            const resolveErrors = (err: ResponseError) => {
                signUpForm.setIsLocked(false);
                signUpForm.setErrors(err.data?.errors || { email: err?.data?.message });
            };

            identityService
                .make(values)
                .then(() => setAuthEmailSent(true))
                .catch((err) => resolveErrors(err));
        },
    );

    const formOrganization = useFormBuilder(
        {
            name: '',
            kvk: '',
            btw: '',
            email: '',
            email_public: false,
            phone: '',
            phone_public: false,
            website: 'https://',
            website_public: false,
            iban: '',
            iban_confirmation: '',
            business_type_id: null,
            media_uid: null,
        },
        async (values) => {
            if (values && values.iban != values.iban_confirmation) {
                formOrganization.setIsLocked(false);
                formOrganization.setErrors({ iban_confirmation: [translate('validation.iban_confirmation')] });
                return;
            }

            const data = JSON.parse(JSON.stringify(values));

            if (typeof data.iban === 'string') {
                data.iban = data.iban.replace(/\s/g, '');
            }

            const submit = async () => {
                return organizationService
                    .store(data)
                    .then((res) => {
                        setOrganizationValue(res.data.data);
                        goToStep(Steps.EMPLOYEES);
                    })
                    .catch((err: ResponseError) => {
                        formOrganization.setErrors(err.data.errors);
                        formOrganization.setIsLocked(false);
                    });
            };

            if (orgMediaFile) {
                await mediaService.store('organization_logo', orgMediaFile).then((res) => {
                    formOrganization.update({ media_uid: res.data.data.uid });
                    Object.assign(data, { media_uid: res.data.data.uid });
                    setOrgMediaFile(null);
                });
            }

            return submit();
        },
    );

    const formOrganizationUpdate = formOrganization.update;

    const employeeForm = useFormBuilder({ id: null, email: undefined }, (values) => {
        const version = organizationVersion.current;

        // Role operation_officer
        const operation_officer = 5;
        const data = { ...values, roles: [operation_officer] };

        const promise = data.id
            ? employeesService.update(organization.id, data.id, data)
            : employeesService.store(organization.id, data);

        promise
            .then((res) => {
                if (version !== organizationVersion.current) {
                    return;
                }

                if (!values.id) {
                    setEmployees((employees) => {
                        return [...(employees || []), res.data.data];
                    });
                } else {
                    setEmployees((employees) => {
                        return employees.map((employee) => {
                            if (employee.id == values.id) {
                                return res.data.data;
                            }

                            return employee;
                        });
                    });
                }
            })
            .catch((err: ResponseError) => {
                if (version !== organizationVersion.current) {
                    return;
                }

                if (err.status == 429) {
                    employeeForm.setErrors({ email: new Array(err.data.message) });
                } else {
                    employeeForm.setErrors(err.data.errors);
                }
            })
            .finally(() => {
                if (version === organizationVersion.current) {
                    employeeForm.setIsLocked(false);
                }
            });
    });

    const resetEmployeeForm = employeeForm.reset;

    const saveEmployee = useCallback(
        (e: SubmitEvent) => {
            e?.preventDefault();

            openModal((modal) => (
                <ModalNotification
                    modal={modal}
                    title={'Bevestig uitnodiging'}
                    className={'modal-md'}
                    description={
                        <Fragment>
                            Wilt u medewerker met het e-mailadres{' '}
                            <strong className="text-primary">{employeeForm.values.email}</strong> uitnodigen?
                            <br />
                            Deze medewerker zal hier over een e-mail ontvangen.
                        </Fragment>
                    }
                    buttonCancel={{
                        text: 'Annuleer',
                        onClick: () => modal.close(),
                    }}
                    buttonSubmit={{
                        text: 'Bevestigen',
                        onClick: () => {
                            modal.close();
                            employeeForm.submit();
                        },
                    }}
                />
            ));
        },
        [employeeForm, openModal],
    );

    const deleteEmployee = useCallback(
        function (employee: Employee) {
            const version = organizationVersion.current;

            employeesService.delete(organization.id, employee.id).then(() => {
                if (version !== organizationVersion.current) {
                    return;
                }

                setEmployees((employees) => {
                    return employees.filter((_employee) => {
                        return !_employee.id || _employee.id != employee.id;
                    });
                });
            });
        },
        [employeesService, organization?.id],
    );

    const loadOrganizations = useCallback(() => {
        return new Promise<Array<Organization>>((resolve, reject) =>
            organizationService.list({ per_page: 500 }).then((res) => {
                setOrganizationsList(res.data.data);
                resolve(res.data.data);
            }, reject),
        );
    }, [organizationService]);

    const loadOrganizationEmployees = useCallback(
        (organizationId: number) => {
            const version = organizationVersion.current;

            employeesService.list(organizationId, { per_page: 100 }).then((res) => {
                if (version !== organizationVersion.current) {
                    return;
                }

                setEmployees(res.data.data.filter((item) => item.identity_address !== authIdentity?.address));
            });
        },
        [authIdentity?.address, employeesService],
    );

    const goToStep = useCallback(
        (targetStep: Steps): void => {
            if (STEPS_AVAILABLE.includes(targetStep)) {
                setStep(targetStep);
                progressStorage.set('step', targetStep);
            }
        },
        [progressStorage, STEPS_AVAILABLE],
    );

    const fetchBusinessTypes = useCallback(() => {
        businessTypeService.list({ per_page: 9999 }).then((res) => {
            setBusinessTypes(res.data.data);
        });
    }, [businessTypeService]);

    const setOrganizationValue = useCallback(
        (organization: Organization) => {
            if (organization.id !== organizationId) {
                organizationVersion.current += 1;
                setEmployees(null);
                resetEmployeeForm();
            }

            setOrganization(organization);
            progressStorage.set('organizationForm', JSON.stringify(organization));
        },
        [organizationId, progressStorage, resetEmployeeForm],
    );

    const selectOrganization = useCallback(
        (organization: Organization) => {
            setOrganizationValue(organization);
            goToStep(Steps.EMPLOYEES);
        },
        [goToStep, setOrganizationValue],
    );

    const addOrganization = useCallback(() => {
        formOrganization.reset();
        progressStorage.delete('organizationForm');
        goToStep(Steps.ORGANIZATION_ADD);
    }, [formOrganization, goToStep, progressStorage]);

    const next = useCallback(
        function () {
            if (step == Steps.ORGANIZATION_ADD) {
                formOrganization.submit();
            } else {
                goToStep(STEPS[STEPS.indexOf(step) + 1]);
            }
        },
        [STEPS, formOrganization, goToStep, step],
    );

    const back = useCallback(() => {
        if (step == Steps.EMPLOYEES || (step == Steps.ORGANIZATION_ADD && organizationsList?.length > 0)) {
            return goToStep(Steps.SELECT_ORGANIZATION);
        }

        goToStep(STEPS[STEPS.indexOf(step) - 1]);
    }, [STEPS, goToStep, organizationsList?.length, step]);

    const finish = useCallback(() => {
        navigate(getStateRouteUrl(DashboardRoutes.ORGANIZATION, { organizationId: organization.id }));
    }, [navigate, organization?.id]);

    const cancelAddOrganization = useCallback(() => {
        if (STEPS.includes(Steps.ORGANIZATION_ADD)) {
            return back();
        }

        return goToStep(Steps.SELECT_ORGANIZATION);
    }, [back, STEPS, goToStep]);

    const selectPhoto = useCallback((file: File | Blob) => {
        setOrgMediaFile(file);
    }, []);

    useEffect(() => {
        if (organizationId) {
            loadOrganizationEmployees(organizationId);
        }
    }, [organizationId, loadOrganizationEmployees]);

    useEffect(() => {
        if (STEPS.indexOf(step) >= STEPS.indexOf(Steps.ORGANIZATION_ADD) && progressStorage.has('organizationForm')) {
            const storedOrganization = JSON.parse(progressStorage.get('organizationForm'));

            formOrganizationUpdate(storedOrganization);
            setOrganizationValue(storedOrganization);
        }

        if (step == Steps.SELECT_ORGANIZATION) {
            loadOrganizations().then((organizations) => {
                if (organizations.length == 0) {
                    goToStep(Steps.ORGANIZATION_ADD);
                }
            });
        }
    }, [STEPS, formOrganizationUpdate, goToStep, loadOrganizations, progressStorage, setOrganizationValue, step]);

    useEffect(() => {
        fetchBusinessTypes();
    }, [fetchBusinessTypes]);

    useEffect(() => {
        if (authToken && organizations === null) {
            return;
        }

        const step = progressStorage.get('step');

        if (authToken && step == Steps.CREATE_PROFILE) {
            return goToStep(organizations?.length > 0 ? Steps.SELECT_ORGANIZATION : Steps.ORGANIZATION_ADD);
        }

        if (!STEPS_AVAILABLE.includes(step)) {
            return goToStep(Steps.INFO_GENERAL);
        }

        goToStep(step);
    }, [STEPS_AVAILABLE, authToken, goToStep, organizations, progressStorage]);

    useEffect(() => {
        return () => progressStorage.clear();
    }, [progressStorage]);

    return (
        <div className="block block-sign_up">
            <div className="block-wrapper">
                <div className="sign_up-header">
                    <div className="sign_up-header-item flex-grow">
                        <NavLink to={getStateRouteUrl(DashboardRoutes.HOME)} className="sign_up-header-item-button">
                            <em className="mdi mdi-chevron-left" />
                            Verlaat het formulier
                        </NavLink>
                    </div>

                    <div className="sign_up-header-item">
                        {!authToken ? (
                            <StateNavLink name={DashboardRoutes.SIGN_IN} className="sign_up-header-item-button">
                                Inloggen
                                <em className="mdi mdi-login icon-end" />
                            </StateNavLink>
                        ) : (
                            <StateNavLink name={DashboardRoutes.ORGANIZATIONS} className="sign_up-header-item-button">
                                Open beheeromgeving
                            </StateNavLink>
                        )}
                    </div>
                </div>

                <h2 className="block-title">{translate('sign_up_provider.header.main_header')}</h2>

                {step == Steps.INFO_GENERAL && (
                    <Fragment>
                        <SignUpProgress infoSteps={INFO_STEPS} step={stepNumber} shownSteps={shownSteps} />

                        <div className="sign_up-pane" data-dusk="stepGeneral">
                            <div className="sign_up-pane-header">
                                {translate('sign_up_provider.header.title_step_1')}
                            </div>
                            <div className="sign_up-pane-body">
                                <div className="sign_up-pane-text">
                                    {translate('sign_up_provider.general.description')}
                                </div>
                                <div className="sign_up-pane-text">
                                    <h5 className="sign_up-pane-heading">
                                        {translate('sign_up_provider.general.options_title')}
                                    </h5>
                                    <ul className="list-normal">
                                        <li className="sign_up-pane-text list-item-normal">
                                            {translate('sign_up_provider.general.options_1')}
                                        </li>
                                        <li className="sign_up-pane-text list-item-normal">
                                            {translate('sign_up_provider.general.options_2')}
                                        </li>
                                        <li className="sign_up-pane-text list-item-normal">
                                            {translate('sign_up_provider.general.options_3')}
                                        </li>
                                        <li className="sign_up-pane-text list-item-normal">
                                            {translate('sign_up_provider.general.options_4')}
                                        </li>
                                    </ul>
                                </div>
                                <div className="sign_up-pane-text">
                                    <h5 className="sign_up-pane-heading">
                                        {translate('sign_up_provider.general.how_title')}
                                    </h5>
                                    {translate('sign_up_provider.general.how_description')}
                                </div>
                                {!authToken && (
                                    <div className="sign_up-pane-text">
                                        <h5 className="sign_up-pane-heading">
                                            {translate('sign_up_provider.general.account_title')}
                                        </h5>
                                        <StateNavLink
                                            name={DashboardRoutes.SIGN_IN}
                                            className="sign_up-pane-link sign_up-pane-link-inline">
                                            {translate('sign_up_provider.general.account_link')}
                                        </StateNavLink>{' '}
                                        {translate('sign_up_provider.general.account_description')}
                                    </div>
                                )}
                                <div className="sign_up-pane-text">
                                    <h5 className="sign_up-pane-heading">
                                        {translate('sign_up_provider.general.help_title')}
                                    </h5>
                                    <div>
                                        {translate('sign_up_provider.general.help_before')}{' '}
                                        {envData?.config?.help_link ? (
                                            <a
                                                href={envData.config.help_link}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="sign_up-pane-link sign_up-pane-link-inline">
                                                {translate('sign_up_provider.general.help_link')}
                                            </a>
                                        ) : (
                                            translate('sign_up_provider.general.help_link')
                                        )}{' '}
                                        {translate('sign_up_provider.general.help_after')}
                                    </div>
                                    <div>
                                        <strong>{translate('sign_up_provider.general.phone_label')}</strong>&nbsp;{' '}
                                        <a
                                            href="tel:+31850043387"
                                            className="sign_up-pane-link sign_up-pane-link-inline">
                                            +31 (0) 85 004 33 87
                                        </a>
                                    </div>
                                    <div>
                                        <strong>{translate('sign_up_provider.general.email_label')}</strong>&nbsp;{' '}
                                        <a
                                            href="mailto:support@forus.io"
                                            className="sign_up-pane-link sign_up-pane-link-inline">
                                            support@forus.io
                                        </a>
                                    </div>
                                </div>
                            </div>

                            <SignUpFooter
                                endActions={
                                    <button
                                        className="button button-text button-text-padless"
                                        type={'button'}
                                        onClick={next}
                                        data-dusk="nextBtn"
                                        tabIndex={0}>
                                        {translate('sign_up_provider.buttons.next')}
                                        <em className="mdi mdi-chevron-right icon-right" />
                                    </button>
                                }
                            />
                        </div>
                    </Fragment>
                )}

                {step == Steps.INFO_REQUIREMENTS && (
                    <Fragment>
                        <SignUpProgress infoSteps={INFO_STEPS} step={stepNumber} shownSteps={shownSteps} />

                        <div className="sign_up-pane" data-dusk="stepInfoRequirements">
                            <div className="sign_up-pane-header">
                                {translate('sign_up_provider.header.title_step_2')}
                            </div>
                            <div className="sign_up-pane-body">
                                <div className="sign_up-pane-text">
                                    {translate('sign_up_provider.requirements.description')}
                                </div>
                                <div className="sign_up-pane-text">
                                    <ul className="list-normal">
                                        <li className="sign_up-pane-text list-item-normal">
                                            {translate('sign_up_provider.requirements.options_1')}
                                        </li>
                                        <li className="sign_up-pane-text list-item-normal">
                                            {translate('sign_up_provider.requirements.options_2')}
                                        </li>
                                        <li className="sign_up-pane-text list-item-normal">
                                            {translate('sign_up_provider.requirements.options_3')}
                                        </li>
                                    </ul>
                                </div>
                                <div className="sign_up-pane-text">
                                    <h5 className="sign_up-pane-heading">
                                        {translate('sign_up_provider.requirements.scan_title')}
                                    </h5>
                                    {translate('sign_up_provider.requirements.scan_description')}
                                </div>
                            </div>

                            <SignUpFooter
                                startActions={
                                    <button
                                        type="button"
                                        className="button button-text button-text-padless"
                                        onClick={back}>
                                        <em className="mdi mdi-chevron-left icon-left" />
                                        {translate('sign_up_provider.buttons.back')}
                                    </button>
                                }
                                endActions={
                                    <button
                                        type="button"
                                        className="button button-text button-text-padless"
                                        data-dusk="nextBtn"
                                        onClick={next}>
                                        {translate('sign_up_provider.buttons.next')}
                                        <em className="mdi mdi-chevron-right icon-right" />
                                    </button>
                                }
                            />
                        </div>
                    </Fragment>
                )}

                {step == Steps.CREATE_PROFILE && (
                    <Fragment>
                        <SignUpProgress infoSteps={INFO_STEPS} step={stepNumber} shownSteps={shownSteps} />

                        <div className="sign_up-pane" data-dusk="stepCreateProfile">
                            <div className="sign_up-pane-header">
                                {translate('sign_up_provider.header.title_step_3')}
                            </div>

                            {!authEmailSent && (
                                <div className="sign_up-pane-body" data-dusk="emailForm">
                                    <div className="sign_up-pane-heading">
                                        {translate('sign_up_provider.no_app.enter_email')}
                                    </div>
                                    <div className="sign_up-pane-text">
                                        {translate('sign_up_provider.no_app.instructions')}
                                    </div>
                                    <form className="sign-up-form form" onSubmit={signUpForm.submit}>
                                        <div className="row">
                                            <div className="col col-md-7 col-xs-12">
                                                <div className="form-group">
                                                    <label className="form-label">E-mailadres</label>
                                                    <UIControlText
                                                        value={signUpForm.values.email}
                                                        onChange={(e) => signUpForm.update({ email: e.target.value })}
                                                        className={'large'}
                                                        placeholder={'e-mail@e-mail.nl'}
                                                        autoComplete={'email'}
                                                        type="email"
                                                        dataDusk="emailInput"
                                                    />
                                                    <FormError error={signUpForm.errors?.email} />
                                                </div>
                                            </div>
                                            <div className="col col-md-5 col-xs-12">
                                                <div className="form-group">
                                                    <label className="form-label">&nbsp;</label>
                                                    <button
                                                        className="button button-primary button-fill"
                                                        type="submit"
                                                        data-dusk="emailFormSubmit"
                                                        disabled={!signUpForm.values.email || signUpForm.isLocked}>
                                                        {translate('sign_up_provider.app_instruction.create_profile')}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </form>
                                </div>
                            )}

                            {authEmailSent && (
                                <div className="sign_up-pane-body text-center" data-dusk="authEmailSent">
                                    <div className="sign_up-pane-media">
                                        <img src={assetUrl('/assets/img/email_confirmed.svg')} alt={''} />
                                    </div>
                                    <div className="sign_up-pane-heading sign_up-pane-heading-lg text-primary-mid">
                                        {translate('sign_up_provider.labels.email_sent_title')}
                                    </div>
                                    <div className="sign_up-pane-text">
                                        {translate('sign_up_provider.labels.email_sent_description')}
                                        &nbsp;
                                        <span className="sign_up-pane-link">{signUpForm.values.email}</span>
                                        <br />
                                        {translate('sign_up_provider.labels.email_sent_description_end')}
                                        <br />
                                        <br />
                                        <EmailProviderLink email={signUpForm.values.email} />
                                    </div>
                                </div>
                            )}

                            <SignUpFooter
                                startActions={
                                    <div className="button button-text button-text-padless" onClick={back} tabIndex={0}>
                                        <em className="mdi mdi-chevron-left icon-lefts" />
                                        {translate('sign_up_provider.buttons.back')}
                                    </div>
                                }
                            />
                        </div>
                    </Fragment>
                )}

                {step == Steps.SELECT_ORGANIZATION && (
                    <Fragment>
                        <SignUpProgress infoSteps={INFO_STEPS} step={stepNumber} shownSteps={shownSteps} />

                        <div className="sign_up-pane" data-dusk="stepSelectOrganization">
                            <div className="sign_up-pane-header">
                                {translate('sign_up_provider.header.title_step_4')}
                            </div>
                            <div className="sign_up-pane-body">
                                <div className="sign_up-pane-text">
                                    {translate('sign_up_provider.header.subtitle_step_4')}
                                </div>
                                <br />
                                <div className="sign_up-organizations">
                                    {organizationsList?.map((item, index) => (
                                        <a
                                            key={item.id}
                                            className={classNames(
                                                'sign_up-organization',
                                                item.id == organization?.id && 'active',
                                            )}
                                            data-dusk={`organizationItem${index}`}
                                            onClick={(e) => {
                                                e?.preventDefault();
                                                selectOrganization(item);
                                            }}>
                                            <div className="sign_up-organization-logo">
                                                <img
                                                    src={
                                                        item.logo?.sizes?.thumbnail ||
                                                        assetUrl('./assets/img/organization-no-logo.svg')
                                                    }
                                                    alt={''}
                                                />
                                            </div>
                                            <div className="sign_up-organization-title">{item.name}</div>
                                        </a>
                                    ))}
                                </div>
                                <div
                                    className="button button-primary-outline button-fill visible-sm visible-xs"
                                    onClick={addOrganization}>
                                    <div className="mdi mdi-plus-circle-outline icon-start" />
                                    {translate('sign_up_sponsor.buttons.organization_add')}
                                </div>
                            </div>
                            <div className="sign_up-pane-body visible-md visible-lg">
                                <div
                                    className="button button-primary-outline"
                                    data-dusk="addOrganizationBtn"
                                    onClick={addOrganization}>
                                    <div className="mdi mdi-plus-circle-outline icon-start" />
                                    {translate('sign_up_sponsor.buttons.organization_add')}
                                </div>
                            </div>
                            <SignUpFooter
                                startActions={
                                    <div className="button button-text button-text-padless" onClick={back} tabIndex={0}>
                                        <em className="mdi mdi-chevron-left icon-lefts" />
                                        {translate('sign_up_provider.buttons.back')}
                                    </div>
                                }
                            />
                        </div>
                    </Fragment>
                )}

                {step == Steps.ORGANIZATION_ADD && (
                    <Fragment>
                        <SignUpProgress infoSteps={INFO_STEPS} step={stepNumber} shownSteps={shownSteps} />

                        <div className="sign_up-pane" data-dusk="stepOrganizationAdd">
                            <form
                                className="form"
                                onSubmit={(e) => {
                                    e?.preventDefault();
                                    next();
                                }}>
                                <div className="sign_up-pane-header">
                                    {translate('sign_up_provider.header.title_step_5')}
                                </div>
                                <div className="sign_up-pane-body">
                                    <div className="sign_up-pane-text">
                                        {translate('sign_up_provider.header.subtitle_step_5')}
                                    </div>
                                </div>
                                <div className="sign_up-pane-body sign_up-pane-body-padless">
                                    <div className="sign_up-pane-section">
                                        <div className="sign_up-pane-col sign_up-pane-col-2">
                                            <FormGroup
                                                label={translate('organization_edit.labels.name')}
                                                dusk="name"
                                                error={formOrganization.errors.name}
                                                info={translate('organization_edit.tooltips.name')}
                                                input={(id) => (
                                                    <UIControlText
                                                        id={id}
                                                        value={formOrganization.values.name}
                                                        onChange={(e) =>
                                                            formOrganization.update({ name: e.target.value })
                                                        }
                                                        placeholder={'Bedrijfsnaam'}
                                                        autoComplete={'organization'}
                                                        dataDusk="nameInput"
                                                    />
                                                )}
                                            />

                                            <FormGroup
                                                label={translate('organization_edit.labels.bank')}
                                                dusk="iban"
                                                error={formOrganization.errors.iban}
                                                info={translate('organization_edit.tooltips.bank')}
                                                input={(id) => (
                                                    <UIControlText
                                                        id={id}
                                                        value={formOrganization.values.iban}
                                                        onChange={(e) =>
                                                            formOrganization.update({ iban: e.target.value })
                                                        }
                                                        dataDusk="ibanInput"
                                                        placeholder={'Voorbeeld: NL123456789B01'}
                                                    />
                                                )}
                                            />

                                            <FormGroup
                                                label={translate('organization_edit.labels.iban_confirmation')}
                                                error={formOrganization.errors.iban_confirmation}
                                                info={translate('organization_edit.tooltips.iban_confirmation')}
                                                input={(id) => (
                                                    <UIControlText
                                                        id={id}
                                                        value={formOrganization.values.iban_confirmation}
                                                        onChange={(e) =>
                                                            formOrganization.update({
                                                                iban_confirmation: e.target.value,
                                                            })
                                                        }
                                                        dataDusk="ibanConfirmationInput"
                                                        placeholder={'Voorbeeld: NL123456789B01'}
                                                    />
                                                )}
                                            />
                                        </div>
                                        <div className="sign_up-pane-col sign_up-pane-col-1">
                                            <PhotoSelector
                                                type={'organization_logo'}
                                                template="photo-selector-sign_up"
                                                selectPhoto={selectPhoto}
                                                description={translate('organization_edit.labels.photo_description')}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="sign_up-pane-body sign_up-pane-body-padless">
                                    <div className="sign_up-pane-section" style={{ paddingRight: '30px' }}>
                                        <div className="sign_up-pane-col">
                                            <FormGroup
                                                label={translate('organization_edit.labels.mail')}
                                                dusk="email"
                                                input={(id) => (
                                                    <div className="row">
                                                        <div className="col col-md-8 col-xs-12">
                                                            <FormGroupInfo
                                                                error={formOrganization.errors.email}
                                                                duskPrefix="email"
                                                                info={translate('organization_edit.tooltips.email')}>
                                                                <UIControlText
                                                                    id={id}
                                                                    value={formOrganization.values.email}
                                                                    onChange={(e) =>
                                                                        formOrganization.update({
                                                                            email: e.target.value,
                                                                        })
                                                                    }
                                                                    placeholder={'Voorbeeld: info@bedrijfsnaam.nl'}
                                                                    autoComplete={'email'}
                                                                    type="email"
                                                                    dataDusk="emailInput"
                                                                />
                                                            </FormGroupInfo>
                                                        </div>
                                                        <div className="col col-md-4 col-xs-12">
                                                            <UIControlCheckbox
                                                                id={'email_public_input'}
                                                                name="email_public"
                                                                className="make-public"
                                                                label={translate(
                                                                    'organization_edit.labels.make_public',
                                                                )}
                                                                checked={formOrganization.values.email_public}
                                                                onChange={(e) =>
                                                                    formOrganization.update({
                                                                        email_public: e.target.checked,
                                                                    })
                                                                }
                                                                dataDusk="emailPublicCheckbox"
                                                            />
                                                        </div>
                                                    </div>
                                                )}
                                            />

                                            <FormGroup
                                                label={translate('organization_edit.labels.phone')}
                                                dusk="phone"
                                                input={(id) => (
                                                    <div className="row">
                                                        <div className="col col-md-8 col-xs-12">
                                                            <FormGroupInfo
                                                                error={formOrganization.errors.phone}
                                                                duskPrefix="phone"
                                                                info={translate('organization_edit.tooltips.phone')}>
                                                                <UIControlText
                                                                    id={id}
                                                                    value={formOrganization.values.phone}
                                                                    onChange={(e) =>
                                                                        formOrganization.update({
                                                                            phone: e.target.value,
                                                                        })
                                                                    }
                                                                    placeholder={'Voorbeeld: 06 123 45 678'}
                                                                    autoComplete={'tel'}
                                                                    dataDusk="phoneInput"
                                                                />
                                                            </FormGroupInfo>
                                                        </div>
                                                        <div className="col col-md-4 col-xs-12">
                                                            <UIControlCheckbox
                                                                id={'phone_public_input'}
                                                                name="phone_public"
                                                                className="make-public"
                                                                label={translate(
                                                                    'organization_edit.labels.make_public',
                                                                )}
                                                                checked={formOrganization.values.phone_public}
                                                                onChange={(e) =>
                                                                    formOrganization.update({
                                                                        phone_public: e.target.checked,
                                                                    })
                                                                }
                                                                dataDusk="phonePublicCheckbox"
                                                            />
                                                        </div>
                                                    </div>
                                                )}
                                            />

                                            <FormGroup
                                                label={translate('organization_edit.labels.website')}
                                                dusk="website"
                                                input={(id) => (
                                                    <div className="row">
                                                        <div className="col col-md-8 col-xs-12">
                                                            <FormGroupInfo
                                                                error={formOrganization.errors.website}
                                                                duskPrefix="website"
                                                                info={translate('organization_edit.tooltips.website')}>
                                                                <UIControlText
                                                                    id={id}
                                                                    value={formOrganization.values.website || ''}
                                                                    onChange={(e) =>
                                                                        formOrganization.update({
                                                                            website: e.target.value,
                                                                        })
                                                                    }
                                                                    placeholder={'Voorbeeld: https://bedrijfsnaam.nl'}
                                                                    autoComplete={'url'}
                                                                    dataDusk="websiteInput"
                                                                />
                                                            </FormGroupInfo>
                                                        </div>
                                                        <div className="col col-md-4 col-xs-12">
                                                            <UIControlCheckbox
                                                                id={'website_public_input'}
                                                                name="website_public"
                                                                className="make-public"
                                                                label={translate(
                                                                    'organization_edit.labels.make_public',
                                                                )}
                                                                checked={formOrganization.values.website_public}
                                                                onChange={(e) =>
                                                                    formOrganization.update({
                                                                        website_public: e.target.checked,
                                                                    })
                                                                }
                                                                dataDusk="websitePublicCheckbox"
                                                            />
                                                        </div>
                                                    </div>
                                                )}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="sign_up-pane-body sign_up-pane-body-padless">
                                    <div className="sign_up-pane-section" style={{ paddingRight: '30px' }}>
                                        <div className="sign_up-pane-col">
                                            <div className="row">
                                                <div className="col col-md-8 col-xs-12">
                                                    <FormGroup
                                                        label={translate('organization_edit.labels.business_type')}
                                                        error={formOrganization.errors.business_type_id}
                                                        info={translate('organization_edit.tooltips.business_type')}
                                                        input={(id) => (
                                                            <SelectControl
                                                                id={id}
                                                                className={classNames('select-control-sign-up')}
                                                                value={formOrganization.values.business_type_id}
                                                                propKey={'id'}
                                                                onChange={(business_type_id?: number) => {
                                                                    formOrganization.update({ business_type_id });
                                                                }}
                                                                options={businessTypes || []}
                                                                placeholder={'Selecteer organisatie type...'}
                                                                allowSearch={true}
                                                                dusk="businessTypeSelect"
                                                            />
                                                        )}
                                                    />

                                                    <FormGroup
                                                        label={translate('organization_edit.labels.kvk')}
                                                        dusk="kvk"
                                                        error={formOrganization.errors.kvk}
                                                        info={translate('organization_edit.tooltips.kvk')}
                                                        input={(id) => (
                                                            <UIControlText
                                                                id={id}
                                                                value={formOrganization.values.kvk}
                                                                onChange={(e) =>
                                                                    formOrganization.update({ kvk: e.target.value })
                                                                }
                                                                placeholder={'Voorbeeld: 12345678'}
                                                                dataDusk="kvkInput"
                                                            />
                                                        )}
                                                    />

                                                    <FormGroup
                                                        label={translate('organization_edit.labels.tax')}
                                                        error={formOrganization.errors.btw}
                                                        info={translate('organization_edit.tooltips.btw')}
                                                        hint={translate('organization_edit.labels.optional')}
                                                        input={(id) => (
                                                            <UIControlText
                                                                id={id}
                                                                value={formOrganization.values.btw}
                                                                onChange={(e) =>
                                                                    formOrganization.update({ btw: e.target.value })
                                                                }
                                                                placeholder={'Voorbeeld: NL123456789B01'}
                                                                dataDusk="btwInput"
                                                            />
                                                        )}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <SignUpFooter
                                    startActions={
                                        <button
                                            type={'button'}
                                            className="button button-text button-text-padless"
                                            onClick={cancelAddOrganization}
                                            data-dusk="previousBtn"
                                            tabIndex={0}>
                                            <em className="mdi mdi-chevron-left icon-left" />
                                            {translate('sign_up_provider.buttons.back')}
                                        </button>
                                    }
                                    endActions={
                                        <button
                                            type={'submit'}
                                            className="button button-text button-text-padless"
                                            tabIndex={0}
                                            data-dusk="nextBtn">
                                            {translate('sign_up_provider.buttons.next')}
                                            <em className="mdi mdi-chevron-right icon-right" />
                                        </button>
                                    }
                                />
                            </form>
                        </div>
                    </Fragment>
                )}

                {step == Steps.EMPLOYEES && (
                    <Fragment>
                        <SignUpProgress
                            infoSteps={INFO_STEPS}
                            step={stepNumber}
                            shownSteps={shownSteps}
                            finishOnLastStep={false}
                        />

                        <div className="sign_up-pane" data-dusk="stepEmployees">
                            <div className="sign_up-pane-header">
                                {translate('sign_up_provider.header.title_step_7')}
                            </div>
                            <div className="sign_up-pane-body">
                                <TranslateHtml
                                    component={<div className="sign_up-pane-text" />}
                                    i18n={'sign_up_provider.header.subtitle_step_7'}
                                />
                            </div>
                            <div className="sign_up-pane-body">
                                <div className="sign_up-employees">
                                    {employees?.map((employee, index) => (
                                        <div className="sign_up-employee" key={index}>
                                            <span>
                                                {employee.email
                                                    ? employee.email
                                                    : strLimit(employee.identity_address, 32)}
                                            </span>
                                            <div className="sign_up-employee-actions">
                                                <a
                                                    data-dusk={`deleteEmployeeBtn${index}`}
                                                    onClick={() => deleteEmployee(employee)}
                                                    className="mdi mdi-trash-can-outline"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <form className="form" onSubmit={saveEmployee}>
                                    <div className="row">
                                        <div className="col col-md-8 col-xs-12">
                                            <div className="form-group">
                                                <label className="form-label">E-mailadres</label>
                                                <UIControlText
                                                    className={'large'}
                                                    value={employeeForm.values.email}
                                                    onChange={(e) => employeeForm.update({ email: e.target.value })}
                                                    placeholder={'Voorbeeld: e-mail@e-mail.nl'}
                                                    autoComplete={'email'}
                                                    type="email"
                                                    dataDusk="emailInput"
                                                />
                                                <FormError error={employeeForm.errors.email} />
                                            </div>
                                        </div>
                                        <div className="col col-md-4 col-xs-12">
                                            <div className="form-group">
                                                <label className="form-label">&nbsp;</label>
                                                <button
                                                    className="button button-primary button-fill"
                                                    type="submit"
                                                    data-dusk="submitEmployeeForm"
                                                    disabled={!employeeForm.values.email || employeeForm.isLocked}>
                                                    {translate('organization_edit.buttons.add_employee')}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </form>
                            </div>
                            <SignUpFooter
                                startActions={
                                    <div
                                        className="button button-text button-text-padless"
                                        data-dusk="previousBtn"
                                        onClick={back}
                                        tabIndex={0}>
                                        <em className="mdi mdi-chevron-left icon-lefts" />
                                        {translate('sign_up_provider.buttons.back')}
                                    </div>
                                }
                                endActions={
                                    <button
                                        type="button"
                                        className="button button-text button-text-padless"
                                        data-dusk="finishBtn"
                                        onClick={finish}
                                        disabled={employeeForm.isLocked}>
                                        {translate('sign_up_provider.buttons.go_to_dashboard')}
                                        <em className="mdi mdi-chevron-right icon-right" />
                                    </button>
                                }
                            />
                        </div>
                    </Fragment>
                )}
            </div>
        </div>
    );
}
