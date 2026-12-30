import React from 'react';
import classNames from 'classnames';
import IconFacebook from '../../../../../assets/forus-platform/resources/_platform-common/assets/img/social-media/icon-facebook.svg';
import IconInstagram from '../../../../../assets/forus-platform/resources/_platform-common/assets/img/social-media/icon-instagram.svg';
import IconTwitter from '../../../../../assets/forus-platform/resources/_platform-common/assets/img/social-media/icon-twitter.svg';
import IconYoutube from '../../../../../assets/forus-platform/resources/_platform-common/assets/img/social-media/icon-youtube.svg';

export const socialMediaTypes: Array<{ key: string; name: string; icon: React.FC<React.SVGProps<SVGSVGElement>> }> = [
    { key: 'facebook', name: 'Facebook', icon: IconFacebook },
    { key: 'twitter', name: 'Twitter', icon: IconTwitter },
    { key: 'youtube', name: 'YouTube', icon: IconYoutube },
    { key: 'instagram', name: 'Instagram', icon: IconInstagram },
];

export default function SocialMediaIcon({ type, className }: { type?: string; className?: string }) {
    const Icon = socialMediaTypes.find((item) => item.key === type)?.icon;

    if (!Icon) {
        return <em className={classNames('mdi', `mdi-${type}`, className)} aria-hidden="true" />;
    }

    return <Icon className={classNames('social-media-icon', className)} aria-hidden="true" focusable="false" />;
}
