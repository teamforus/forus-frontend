import classNames from 'classnames';
import { DecisionTreeOption } from '../types';

export default function DecisionTreeOptions({
    options,
    selected,
    onSelect,
}: {
    options: DecisionTreeOption[];
    selected?: string;
    onSelect: (option: DecisionTreeOption) => void;
}) {
    return (
        <div className="decision-tree-step-options">
            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected === option.value}
                    className={classNames(
                        'button',
                        selected === option.value ? 'button-primary' : 'button-primary-outline',
                    )}
                    onClick={() => onSelect(option)}>
                    {option.label}
                </button>
            ))}
        </div>
    );
}
