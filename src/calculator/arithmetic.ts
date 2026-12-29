const OPERATORS: Record<string, [number, (a: number, b: number) => number]> = {
  '+': [1, (a, b) => a + b],
  '-': [1, (a, b) => a - b],
  '*': [2, (a, b) => a * b],
  '/': [2, (a, b) => a / b],
};

/** Works out a sum such as `2+3*-4`. Returns null if it makes no sense. */
export const calculate = (input: string): number | null => {
  const tokens = input.match(/\d+\.?\d*(?:e-?\d+)?|\.\d+|[-+*/]/g) ?? [];
  if (!tokens.length || tokens.join('') !== input) return null;
  let position = 0;

  const value = (): number | null => {
    const token = tokens[position++];
    if (token === '-') {
      const negated = value();
      return negated === null ? null : -negated;
    }
    const number = Number(token);
    return token === undefined || Number.isNaN(number) ? null : number;
  };

  const expression = (minimum: number): number | null => {
    let left = value();
    while (left !== null && position < tokens.length) {
      const operator = OPERATORS[tokens[position]];
      if (!operator) return null;
      const [rank, apply] = operator;
      if (rank < minimum) break;
      position++;
      const right = expression(rank + 1);
      if (right === null) return null;
      left = apply(left, right);
    }
    return left;
  };

  const result = expression(1);
  return result === null || !Number.isFinite(result) ? null : result;
};

/** At most ten digits, without the noise of binary fractions. */
export const format = (value: number) => {
  const rounded = Number(value.toPrecision(10));
  const size = Math.abs(rounded);
  if (size !== 0 && (size >= 1e10 || size < 1e-6))
    return rounded.toExponential(4).replace('e+', 'e');
  return String(rounded).replace(/^(-?)0\./, '$1.');
};
