import React from 'react';

export default function LoadingCard({
    type = 'card',
    description = null,
}: {
    type?: 'card' | 'card-section' | 'standalone';
    description?: string;
}) {
    const icon = <em className="mdi mdi-loading mdi-spin" aria-hidden="true" />;

    if (type === 'standalone') {
        return (
            <div className="card-loading card-loading-standalone" role="status">
                {icon}
                {description}
            </div>
        );
    }

    const cardSection = (
        <div className="card-section">
            <div className="card-loading">{icon}</div>
            {description && <div className="card-text text-center">{description}</div>}
        </div>
    );

    return type === 'card' ? <div className="card">{cardSection}</div> : cardSection;
}
