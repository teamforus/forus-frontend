import React from 'react';
import classNames from 'classnames';
import IconFacebook from '../../../../../assets/forus-platform/resources/_platform-common/assets/img/social-media/icon-facebook.svg';
import IconInstagram from '../../../../../assets/forus-platform/resources/_platform-common/assets/img/social-media/icon-instagram.svg';
import IconTwitter from '../../../../../assets/forus-platform/resources/_platform-common/assets/img/social-media/icon-twitter.svg';
import IconYoutube from '../../../../../assets/forus-platform/resources/_platform-common/assets/img/social-media/icon-youtube.svg';

const icons: { [type: string]: React.FC<React.SVGProps<SVGSVGElement>> } = {
    facebook: IconFacebook,
    instagram: IconInstagram,
    twitter: IconTwitter,
    youtube: IconYoutube,
};

export default function SocialMediaIcon({ type, className }: { type?: string; className?: string }) {
    const Icon = icons[type];

    if (!Icon) {
        return <em className={classNames('mdi', `mdi-${type}`, className)} aria-hidden="true" />;
    }

    return <Icon className={classNames('social-media-icon', className)} aria-hidden="true" focusable="false" />;
}
