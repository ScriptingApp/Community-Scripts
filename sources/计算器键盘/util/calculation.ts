type CalculateToken = number | "+" | "-" | "×" | "÷";

export function calculate(expression: string) {
  const tokens = parseExpression(expression);
  if (tokens === null) {
    return null;
  }

  const result = calculateTokens(tokens);
  if (!Number.isFinite(result)) {
    return null;
  }

  return Number.isInteger(result) ? String(result) : String(Number(result.toFixed(10)));
}

function parseExpression(expression: string): CalculateToken[] | null {
  const tokens: CalculateToken[] = [];
  let numberText = "";

  for (let i = 0; i < expression.length; i++) {
    const char = expression[i];

    if ((char >= "0" && char <= "9") || char === "." || isUnaryMinus(char, numberText, tokens)) {
      numberText += char;
      continue;
    }

    if (isOperator(char)) {
      const number = parseNumber(numberText);
      if (number === null) {
        return null;
      }

      tokens.push(number, char);
      numberText = "";
      continue;
    }

    return null;
  }

  if (numberText === "" && typeof tokens[tokens.length - 1] === "string") {
    tokens.pop();
    return tokens.length > 0 ? tokens : null;
  }

  const number = parseNumber(numberText);
  if (number === null) {
    return null;
  }

  tokens.push(number);
  return tokens;
}

function calculateTokens(tokens: CalculateToken[]) {
  const pending: CalculateToken[] = [];
  let current = tokens[0] as number;

  for (let i = 1; i < tokens.length; i += 2) {
    const operator = tokens[i];
    const next = tokens[i + 1] as number;

    if (operator === "×") {
      current *= next;
    } else if (operator === "÷") {
      current /= next;
    } else {
      pending.push(current, operator);
      current = next;
    }
  }

  pending.push(current);

  let result = pending[0] as number;
  for (let i = 1; i < pending.length; i += 2) {
    const operator = pending[i];
    const next = pending[i + 1] as number;
    result = operator === "+" ? result + next : result - next;
  }

  return result;
}

function isOperator(char: string): char is "+" | "-" | "×" | "÷" {
  return char === "+" || char === "-" || char === "×" || char === "÷";
}

function isUnaryMinus(char: string, numberText: string, tokens: CalculateToken[]) {
  const previous = tokens[tokens.length - 1];
  return char === "-" && numberText === "" && (tokens.length === 0 || typeof previous === "string");
}

function parseNumber(text: string) {
  if (text === "" || text === "-" || text === "." || text === "-.") {
    return null;
  }

  const number = Number(text);
  return Number.isFinite(number) ? number : null;
}
