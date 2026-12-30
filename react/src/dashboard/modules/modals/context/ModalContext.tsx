import React, { createContext, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { uniqueId } from 'lodash';
import { useLocation } from 'react-router';

export interface ModalConfig {
    onClosed?: (modal?: ModalState) => void;
    disableAutoLoader?: boolean;
    closeOnNavigate?: boolean;
}

export interface Modal extends ModalConfig {
    builder?: (modal: ModalState) => React.ReactElement;
}

export interface ModalState extends Modal {
    id?: string;
    hidden?: boolean;
    loading?: boolean;
    loadingTimer?: number;
    processing?: boolean;
    closing?: boolean;
    close?: () => void;
    setLoading?: (loaded: boolean) => void;
    setHidden?: (hidden: boolean) => void;
    setProcessing?: (loaded: boolean) => void;
}

export type ModalBuilder = (modal: ModalState) => React.ReactElement;
export type ModalOpener = (builder: ModalBuilder, config?: ModalConfig) => ModalState;

interface ModalsMemo {
    modals: Array<ModalState>;
    openModal: ModalOpener;
    closeModal: (modal: ModalState) => void;
}

const modalsContext = createContext<ModalsMemo>(null);
const { Provider } = modalsContext;

function CloseOnNavigate({ modal }: { modal: ModalState }) {
    const { pathname } = useLocation();
    const initialPath = useRef(pathname);

    useLayoutEffect(() => {
        if (pathname !== initialPath.current && !modal.processing) {
            modal.close();
        }
    }, [modal, modal.processing, pathname]);

    return null;
}

const ModalsProvider = ({ children }: { children: React.ReactElement }) => {
    const [modals, setModals] = useState<Array<ModalState>>([]);
    const [closedModals, setClosedModals] = useState<Array<ModalState>>([]);

    const setLoading = useCallback((id: string, loading: boolean) => {
        setModals((modals) => {
            return [...modals.map((item) => Object.assign(item, item.id == id ? { loading } : {}))];
        });
    }, []);

    const setProcessing = useCallback((id: string, processing: boolean) => {
        setModals((modals) => {
            return [...modals.map((item) => Object.assign(item, item.id == id ? { processing } : {}))];
        });
    }, []);

    const setHidden = useCallback((id: string, hidden: boolean) => {
        setModals((modals) => {
            return [...modals.map((item) => Object.assign(item, item.id == id ? { hidden } : {}))];
        });
    }, []);

    const closeModal = useCallback(
        (modal: ModalState) => {
            if (modal.processing || modal.closing) {
                return;
            }

            if (modal.closeOnNavigate) {
                modal.closing = true;
                window.clearTimeout(modal.loadingTimer);
            }

            setLoading(modal.id, true);

            setTimeout(() => {
                setModals((modals) => [...modals.filter((item) => item !== modal)]);

                if (modal?.onClosed) {
                    setClosedModals((closedModals) => [...closedModals, modal]);
                }
            }, 200);
        },
        [setLoading],
    );

    const openModal = useCallback(
        (builder: ModalBuilder, config: ModalConfig = {}) => {
            const id = uniqueId();
            const loadingTimer = config.disableAutoLoader ? null : window.setTimeout(() => setLoading(id, false), 200);
            const modalState: ModalState = { ...config, id, loadingTimer };

            modalState.loading = true;
            modalState.builder = builder;
            modalState.close = () => closeModal(modalState);
            modalState.setHidden = (loaded: boolean) => setHidden(modalState.id, loaded);
            modalState.setLoading = (loading: boolean) => setLoading(modalState.id, loading);
            modalState.setProcessing = (loading: boolean) => setProcessing(modalState.id, loading);

            setModals((modals) => [...modals, modalState]);

            return modalState;
        },
        [closeModal, setLoading, setHidden, setProcessing],
    );

    useEffect(() => {
        if (closedModals.length === 0) {
            return;
        }

        const modalsToClose = closedModals;

        setClosedModals([]);
        modalsToClose.forEach((modal) => modal.onClosed?.(modal));
    }, [closedModals]);

    return (
        <Provider
            value={{
                modals,
                closeModal,
                openModal,
            }}>
            {modals.map((modal) => modal.closeOnNavigate && <CloseOnNavigate key={modal.id} modal={modal} />)}
            {children}
        </Provider>
    );
};

export { ModalsProvider, modalsContext };
