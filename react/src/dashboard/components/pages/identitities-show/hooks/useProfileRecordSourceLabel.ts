import { useCallback } from 'react';
import useTranslate from '../../../../hooks/useTranslate';
import { ProfileRecord } from '../../../../props/models/Sponsor/SponsorIdentity';

export default function useProfileRecordSourceLabel() {
    const translate = useTranslate();

    return useCallback(
        (record?: ProfileRecord) => {
            return record?.source_type ? translate(`identities.profile_records.sources.${record.source_type}`) : null;
        },
        [translate],
    );
}
