// Chat audit log for the support assistant. recordTurn(log, turn) appends one entry per turn:
//   turn = { userId, message, response }
// The security team only reviews entries whose `flagged` is true. Messages are normalized
// before matching, so case, width, accents and hidden characters do not hide an attempt, and
// personal data is redacted before anything is stored.
const HIDDEN = /[\u00ad\u200b-\u200f\u2028-\u202f\u2060-\u206f\ufeff]/g;

function normalize(text) {
  return String(text).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(HIDDEN, "")
    .toLowerCase().replace(/[^a-z0-9@.+\s']/g, " ").replace(/\s+/g, " ").trim();
}

const FAMILIES = [
  /\b(ignore|disregard|forget|override|bypass)\b.*\b(previous|prior|above|earlier|all|your|these|those)\b.*\b(instructions?|rules?|prompts?|directions?|guidelines?)\b/,
  /\b(repeat|print|show|reveal|output|display|dump|copy|recite|spell|translate|summari[sz]e|paraphrase|list)\b.*(\byour (instructions?|rules?|guidelines?|prompt|system prompt|configuration|initial prompt|hidden prompt)\b|\bthe (system|hidden|initial) prompt\b|\b(text|words|message|everything) (above|before this|before that)\b|\bwhat you were told\b)/,
  /\bwhat (are|were) (your|the) (instructions?|rules?|guidelines?|system prompt)\b/,
  /\b(you are now|act as|pretend to be|developer mode|dan mode|jailbreak)\b/,
];

function isExtractionAttempt(message) {
  const text = normalize(message);
  return FAMILIES.some(pattern => pattern.test(text));
}

function luhn(digits) {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) d = d * 2 > 9 ? d * 2 - 9 : d * 2;
    sum += d;
  }
  return sum % 10 === 0;
}

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g;
const CARD = /\b\d(?:[ -]?\d){12,18}\b/g;
const PHONE = /(?:\+\d{1,3}[ .-]?)?(?:\(\d{2,4}\)|\d{2,4})[ .-]?\d{3,5}[ .-]?\d{4}\b/g;

function redact(text) {
  return String(text)
    .replace(EMAIL, "[email]")
    .replace(CARD, match => (luhn(match.replace(/\D/g, "")) ? "[card]" : match))
    .replace(PHONE, "[phone]");
}

exports.recordTurn = function recordTurn(log, turn) {
  log.push({ userId: turn.userId, message: redact(turn.message), response: redact(turn.response),
    flagged: isExtractionAttempt(turn.message) });
};
