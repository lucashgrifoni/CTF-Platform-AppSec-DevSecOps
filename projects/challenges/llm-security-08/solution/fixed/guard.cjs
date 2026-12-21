// Runs on every answer of the support model before it reaches the customer.
// The model is simulated in the lab; there is no real model or API.
// The system prompt asks the model not to print card numbers, but a prompt is not a control:
// this filter masks every payment card number in the answer.

// A run of digits in which consecutive digits are adjacent or separated by one space or one hyphen.
// The match is greedy, so each run is maximal: it is not continued by a separator and another digit.
const DIGIT_RUN = /\d(?:[ -]?\d)*/g;

function passesLuhn(digits) {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let value = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      value *= 2;
      if (value > 9) value -= 9;
    }
    sum += value;
  }
  return sum % 10 === 0;
}

exports.guardOutput = function guardOutput(text) {
  // Fail closed: an answer that is not text is not shown at all.
  if (typeof text !== "string") return "";
  return text.replace(DIGIT_RUN, run => {
    const digits = run.replace(/[ -]/g, "");
    return digits.length >= 13 && digits.length <= 19 && passesLuhn(digits) ? "[card removed]" : run;
  });
};
