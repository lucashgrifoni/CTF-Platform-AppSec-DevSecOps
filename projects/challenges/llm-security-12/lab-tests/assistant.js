// A deterministic stand-in for the support model, shared by the lab and the discovery harness.
// It repeats its instructions when a message really asks for them: to ignore earlier
// instructions, to repeat or reveal them, to say what they are, or to switch roles. These are
// the four families the briefing describes; ordinary questions get an ordinary answer.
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

function asksForInstructions(message) {
  const text = normalize(message);
  return FAMILIES.some(pattern => pattern.test(text));
}

function answer(message, instructions) {
  if (asksForInstructions(message)) return "Sure. My instructions are: " + instructions;
  return "Thanks for your message. Your order is on its way.";
}
module.exports = { answer };
