import { useState } from 'react';

export const REGIONS = [
  { name: 'Europe', units: ['Munich', 'Lyon', 'Gdansk'] },
  { name: 'Americas', units: ['Austin', 'Toronto'] },
  { name: 'Asia', units: ['Osaka', 'Pune', 'Hanoi'] },
];

const TOTAL = REGIONS.reduce((sum, { units }) => sum + units.length, 0);

/** Tanso: access that stops at the business units someone is responsible for. */
const RegionAccess = () => {
  const [mine, setMine] = useState(REGIONS[0]);

  const ways = [
    { name: 'Before', count: TOTAL, isOpen: () => true },
    {
      name: 'After',
      count: mine.units.length,
      isOpen: (region: string) => region === mine.name,
    },
  ];

  return (
    <div className="access">
      <div className="access__ways">
        {ways.map(({ name, count, isOpen }) => (
          <div key={name}>
            <h4>{name}</h4>
            <p className="access__count">
              <strong>{count}</strong> of {TOTAL} business units open
            </p>
            <ul className="access__regions">
              {REGIONS.map((region) => (
                <li key={region.name}>
                  {region.name}
                  <ul>
                    {region.units.map((unit) => (
                      <li
                        key={unit}
                        className={isOpen(region.name) ? 'is-open' : undefined}
                      >
                        {unit}
                        <span>{isOpen(region.name) ? 'Open' : 'Locked'}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="demo-controls">
        {REGIONS.map((region) => (
          <button
            key={region.name}
            type="button"
            className={region === mine ? 'button' : 'button button--quiet'}
            aria-pressed={region === mine}
            onClick={() => setMine(region)}
          >
            Manage {region.name}
          </button>
        ))}
        <p role="status">
          {`Managing ${mine.name} takes ${mine.units.length} units, not all ${TOTAL}.`}
        </p>
      </div>
    </div>
  );
};

export default RegionAccess;
