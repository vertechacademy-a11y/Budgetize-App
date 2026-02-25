import { Check } from 'lucide-react';
import './CategorySelect.css';

/**
 * CategorySelect — Emoji tile grid category picker.
 *
 * Props:
 *   categories  {Array}    — array of category objects from DataContext
 *   value       {string}   — selected category id
 *   onChange    {function} — called with the selected category id
 *   exclude     {string[]} — category ids to hide (e.g. already-budgeted)
 */
export default function CategorySelect({ categories, value, onChange, exclude = [] }) {
    const visible = categories.filter(c => !exclude.includes(c.id));

    return (
        <div className="cat-select-grid" role="radiogroup" aria-label="Select category">
            {visible.map((cat) => {
                const selected = cat.id === value;
                return (
                    <button
                        key={cat.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={cat.name}
                        className={`cat-tile ${selected ? 'selected' : ''}`}
                        style={{
                            '--tile-color': cat.color,
                            '--tile-bg': cat.bgColor,
                        }}
                        onClick={() => onChange(cat.id)}
                    >
                        {selected && (
                            <span className="cat-tile-check" aria-hidden="true">
                                <Check size={10} strokeWidth={3} />
                            </span>
                        )}
                        <span className="cat-tile-emoji" aria-hidden="true">
                            {cat.emoji || cat.icon}
                        </span>
                        <span className="cat-tile-name">{cat.name}</span>
                    </button>
                );
            })}
        </div>
    );
}
