import React from 'react';

/**
 * Two glossy "rocker" keys with an indicator light (Family | Couple).
 * Click a key to filter by it, click the lit key again to show everything.
 */
export default function RockerToggle({ options = [], value = '', onChange }) {
  return (
    <div className="nb-rocker" role="group" aria-label="Filter">
      {options.map((o) => {
        const on = value === o.id;
        return (
          <div className="nb-rocker-cell" key={o.id}>
            <span className="nb-rocker-led" data-on={on} />
            <button type="button" className="nb-rocker-key" data-on={on} aria-pressed={on}
              onClick={() => onChange(on ? '' : o.id)}>
              <span>{o.label}</span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
