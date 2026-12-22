import React, { useCallback, useRef, useState } from 'react';
import classNames from 'classnames';
import { uniqueId } from 'lodash';

export default function UIControlCheckbox({
    id = '',
    name = '',
    label = '',
    value = '',
    checked,
    slim = false,
    small = false,
    className = '',
    disabled = false,
    dataDusk = null,
    onChange = null,
    onChangeValue = null,
}: {
    id?: string;
    name?: string;
    label?: string;
    value?: string;
    slim?: boolean;
    small?: boolean;
    checked?: boolean;
    className?: string;
    disabled?: boolean;
    dataDusk?: string;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onChangeValue?: (checked: boolean) => void;
}) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [innerId] = useState(id || uniqueId('ui_control_checkbox_'));

    const toggleCheckbox = useCallback((e: React.KeyboardEvent) => {
        if (['Enter', 'Space'].includes(e?.key)) {
            inputRef.current.click();
        }
    }, []);

    return (
        <span
            className={classNames(
                'ui-control',
                'ui-control-checkbox',
                className,
                small && 'ui-control-checkbox-sm',
                slim && 'ui-control-checkbox-slim',
                disabled && 'disabled',
            )}>
            <input
                className="form-control"
                hidden={true}
                tabIndex={-1}
                type="checkbox"
                id={innerId}
                ref={inputRef}
                name={name}
                value={value}
                checked={checked}
                disabled={disabled}
                onChange={(e) => {
                    onChange?.(e);
                    onChangeValue?.(e.target.checked);
                }}
            />
            <label
                className="ui-checkbox-label"
                htmlFor={innerId}
                tabIndex={0}
                aria-checked={inputRef?.current?.checked}
                data-dusk={dataDusk}
                onKeyDown={toggleCheckbox}>
                <span className="ui-checkbox-box">
                    <em className="mdi mdi-check" />
                </span>
                {label}
            </label>
        </span>
    );
}
