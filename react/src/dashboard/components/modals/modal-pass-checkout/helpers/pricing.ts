import { currencyFormat } from '../../../../helpers/string';
import type { PaymentAmounts, PaymentSplit } from '../types';

function parseCents(value: string): number | null {
    const parts = /^(\d{1,8})(?:[.,](\d{1,2}))?$/.exec(value.trim());

    if (!parts) {
        return null;
    }

    return Number(parts[1]) * 100 + Number((parts[2] || '').padEnd(2, '0'));
}

export function splitBudgetPayment(amount: string, balance: string | null): PaymentSplit | null {
    const total = parseCents(amount);
    const available = balance === null ? total : parseCents(balance);

    if (total === null || available === null) {
        return null;
    }

    const debit = Math.min(total, available);

    return { total, debit, extra: total - debit };
}

export function validateBudgetPayment(split: PaymentSplit | null) {
    if (!split || split.debit < 2) {
        return 'invalid_amount';
    }

    if (split.extra === 1) {
        return 'invalid_extra';
    }

    return null;
}

export function parseCheckoutPrice(value: string): string | null {
    const cents = parseCents(value);

    return cents === null ? null : (cents / 100).toFixed(2);
}

export function budgetAmounts(split: PaymentSplit): PaymentAmounts {
    return {
        total: currencyFormat(split.total / 100),
        debit: currencyFormat(split.debit / 100),
        collection: split.extra > 0 ? { type: 'extra', amount: currencyFormat(split.extra / 100) } : null,
    };
}
