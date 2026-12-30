import { useLocation, useNavigationType } from 'react-router';
import { getStateRouteUrl } from '../modules/state_router/Router';
import { WebshopRoutes } from '../modules/state_router/RouterBuilder';

export default function useEmailSetupRequest() {
    const { pathname, search, state } = useLocation();
    const navigationType = useNavigationType();

    if (navigationType !== 'POP' && state?.emailSetup === true) {
        return true;
    }

    return pathname === getStateRouteUrl(WebshopRoutes.HOME) && new URLSearchParams(search).get('email_setup') === '1';
}
