import type { ResponseErrorData } from '../../../../../dashboard/props/ApiResponses';
import type Product from '../../../../props/models/Product';
import { Step } from './reservationSteps';

export function hasHiddenReservationFieldError(
    messages: ResponseErrorData,
    reservation: Product['reservation'],
    profileLocked: boolean,
): boolean {
    if (messages.phone && reservation.phone === 'no') {
        return true;
    }

    if (messages.birth_date && (profileLocked || reservation.birth_date === 'no')) {
        return true;
    }

    if (profileLocked && (messages.first_name || messages.last_name)) {
        return true;
    }

    if (messages.user_note && reservation.note === 'no') {
        return true;
    }

    return Object.keys(messages).some((key) => {
        if (!key.startsWith('custom_fields.')) {
            return false;
        }

        const fieldId = Number(key.split('.')[1]);
        return !reservation.fields.some((field) => field.id === fieldId && field.fillable_by === 'requester');
    });
}

export function reservationErrorStep(messages: ResponseErrorData, step: Step) {
    const addressErrors = ['street', 'house_number', 'house_number_addition', 'city', 'postal_code'].some(
        (key) => messages[key],
    );

    if (step === Step.Address || messages.address_type || addressErrors) {
        return Step.Address;
    }

    return messages.user_note && Object.keys(messages).length === 1 ? Step.Notes : Step.Details;
}
