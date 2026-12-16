import { ProfileProp, readProfile } from "./storage";

export type Question = {
  question: string;
  answer: number;
};

export function GenerateQuestion(
  profile: ProfileProp = readProfile()
): Question {
  const enabledOps = profile.operations
    .filter((op) => op.enabled)
    .map((op) => op.label);

  // const randomDigit = () => {
  //   const items = profile.digits;
  //   return items[Math.floor(Math.random() * items.length)].value;
  // };

  const randomNumber = (digits: number) => {
    digits = digits + 1;
    const min = Math.pow(10, digits - 1);
    const max = Math.pow(10, digits) - 1;
    return Math.floor(Math.random() * (max - min + 1)) + min;
  };

  let a = randomNumber(profile.digits[0].value);
  let b = randomNumber(profile.digits[1].value);

  const opLabel = enabledOps[Math.floor(Math.random() * enabledOps.length)];

  let answer: number;
  let questionStr: string;

  switch (opLabel) {
    case "加":
      answer = a + b;
      questionStr = `${a} + ${b}`;
      break;

    case "减":
      if (a < b) [a, b] = [b, a]; // 保证非负
      answer = a - b;
      questionStr = `${a} - ${b}`;
      break;

    case "乘":
      answer = a * b;
      questionStr = `${a} × ${b}`;
      break;

    case "除":
      if (b === 0) b = 1;
      if (a < b)
        a =
          b +
          Math.floor(
            Math.random() * (Math.pow(10, profile.digits[0].value) - b)
          );
      a = a - (a % b); // 保证整除
      answer = a / b;
      questionStr = `${a} ÷ ${b}`;
      break;

    default:
      answer = a + b;
      questionStr = `${a} + ${b}`;
      break;
  }

  return { question: questionStr, answer };
}
