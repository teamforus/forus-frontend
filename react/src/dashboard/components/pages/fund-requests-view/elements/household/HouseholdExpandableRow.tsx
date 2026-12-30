import React, { ReactNode, useState } from 'react';
import TableEntityMain from '../../../../elements/tables/elements/TableEntityMain';

export default function HouseholdExpandableRow({
    dusk,
    title,
    collapseLabel,
    colSpan,
    defaultExpanded = false,
    details,
    children,
}: {
    dusk: string;
    title: string;
    collapseLabel?: string;
    colSpan: number;
    defaultExpanded?: boolean;
    details: ReactNode;
    children: ReactNode;
}) {
    const [expanded, setExpanded] = useState(defaultExpanded);

    const expandable = !!details;

    return (
        <>
            <tr
                data-dusk={dusk}
                className={expandable ? 'tr-clickable tr-narrow' : 'tr-narrow'}
                onClick={expandable ? () => setExpanded((value) => !value) : undefined}>
                <td>
                    <TableEntityMain
                        size="lg"
                        title={title}
                        collapsed={expandable ? !expanded : null}
                        collapseLabel={collapseLabel}
                        collapsePlaceholder={!expandable}
                    />
                </td>
                {children}
            </tr>

            {expandable && expanded && (
                <tr>
                    <td className="td-nested" colSpan={colSpan}>
                        {details}
                    </td>
                </tr>
            )}
        </>
    );
}
