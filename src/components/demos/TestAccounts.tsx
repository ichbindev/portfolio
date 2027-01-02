import { useState } from 'react';

const BUSINESSES = [
  ['Perfectly Real Plumbing LLC', 'Pat Placeholder', 'Texas'],
  ['Lorem & Ipsum Bakery', 'Dolor Amet', 'Oregon'],
  ['Definitely Not a Test Inc.', 'Testy McTest', 'Delaware'],
  ['Foo Bar & Grill', 'Baz Quux', 'Ohio'],
  ['Null Island Tours', 'Zero Zero', 'Hawaii'],
  ['Edge Case Carpentry', "Renée O'Neil-Ünal", 'Maine'],
  ['QWERTY Keys & Locks', 'Asdf Ghjk', 'Utah'],
  ['Staging Environment Theatre', 'Prod Uction', 'New York'],
  ['Hello World Travel', 'Ada Example', 'Nevada'],
  ['404 Lost Dog Rescue', 'Noah Tfound', 'Vermont'],
];
const PLANS = ['Starter', 'Pro', 'Premium'];
const VISIBLE = 10;

/** ZenBusiness: test accounts at the press of a button. */
const TestAccounts = () => {
  const [made, setMade] = useState(7);

  const first = Math.max(0, made - VISIBLE);
  const accounts = Array.from({ length: made - first }, (_, i) => first + i);

  return (
    <div className="test-accounts">
      <ul>
        {accounts.map((id) => {
          const [business, owner, state] = BUSINESSES[id % BUSINESSES.length];
          return (
            <li key={id}>
              <strong>{business}</strong>
              <dl>
                <dt>Owner</dt>
                <dd>{owner}</dd>
                <dt>State</dt>
                <dd>{state}</dd>
                <dt>Plan</dt>
                <dd>{PLANS[id % PLANS.length]}</dd>
              </dl>
            </li>
          );
        })}
      </ul>
      <div className="demo-controls">
        <button
          type="button"
          className="button"
          onClick={() => setMade(made + 1)}
        >
          Make a test account
        </button>
        <p role="status">
          {made} accounts made. Newest:{' '}
          {BUSINESSES[(made - 1) % BUSINESSES.length][0]}
        </p>
      </div>
    </div>
  );
};

export default TestAccounts;
