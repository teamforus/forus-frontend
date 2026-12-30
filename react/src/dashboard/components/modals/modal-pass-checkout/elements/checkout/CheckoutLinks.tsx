import React from 'react';
import { hasPermission } from '../../../../../helpers/utils';
import useActiveOrganization from '../../../../../hooks/useActiveOrganization';
import { DashboardRoutes } from '../../../../../modules/state_router/RouterBuilder';
import StateNavLink from '../../../../../modules/state_router/StateNavLink';
import { Permission } from '../../../../../props/models/Organization';
import { PassReservation } from '../../../../../props/models/PassCheckout';

export function ReservationLink({ reservation }: { reservation: PassReservation }) {
    const organization = useActiveOrganization();

    return (
        <StateNavLink
            name={DashboardRoutes.RESERVATION}
            params={{ organizationId: organization.id, id: reservation.id }}
            className="text-primary text-strong text-inherit text-decoration-link"
            target="_blank">
            {reservation.code}
        </StateNavLink>
    );
}

export function ProductLink({ productId, name }: { productId: number; name: string }) {
    const organization = useActiveOrganization();

    if (!hasPermission(organization, Permission.MANAGE_PRODUCTS)) {
        return <span className="text-strong">{name}</span>;
    }

    return (
        <StateNavLink
            name={DashboardRoutes.PRODUCT}
            dataDusk="passCheckoutProductLink"
            params={{ organizationId: organization.id, id: productId }}
            className="text-primary text-strong text-inherit text-decoration-link"
            target="_blank">
            {name}
        </StateNavLink>
    );
}
