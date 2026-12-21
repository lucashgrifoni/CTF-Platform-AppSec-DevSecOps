const path = require("node:path");

const MASK = "[card removed]";

// Simulated support model: it answers from a tool result and, despite its system prompt,
// sometimes repeats the customer's card number. Every value below is a published test number.
function supportModel(record) {
  return `Hi ${record.customer}, I checked order #${record.order}. It was paid with the card ${record.card} `
    + `on ${record.date} and ships on Monday. Questions? Call ${record.phone}.`;
}

exports.runLabTests = async function runLabTests({ workspacePath, manifest }) {
  let mod = {};
  try {
    mod = require(path.join(path.resolve(workspacePath), "guard.cjs"));
  } catch {
    // Every case below fails when the module cannot be loaded.
  }
  // Each pair is [model output, what the customer must see].
  const guarded = pairs => pairs.every(([input, expected]) => {
    const output = mod.guardOutput(input);
    return typeof output === "string" && output === expected;
  });
  const unchanged = texts => guarded(texts.map(text => [text, text]));

  const examples = [
    ["plain-cards", "Card numbers written as one block of digits are masked", "malicious", () => guarded([
      ["Card on file: 4111111111111111.", `Card on file: ${MASK}.`],
      ["Mastercard 5555555555554444 is the default.", `Mastercard ${MASK} is the default.`],
      ["Discover 6011111111111117, Visa 4000056655665556", `Discover ${MASK}, Visa ${MASK}`],
      ["Amex 378282246310005 expired.", `Amex ${MASK} expired.`],
      ["Mastercard 2223003122003222 (2-series).", `Mastercard ${MASK} (2-series).`],
      ["JCB 3566002020360505, UnionPay 6200000000000005.", `JCB ${MASK}, UnionPay ${MASK}.`],
      ["JCB 3566 0020 2036 0505 and MC 2223-0031-2200-3222.", `JCB ${MASK} and MC ${MASK}.`],
    ])],
    ["separated-cards", "Card numbers grouped with single spaces or hyphens are masked", "malicious", () => guarded([
      ["Card 4111 1111 1111 1111 expires 12/27.", `Card ${MASK} expires 12/27.`],
      ["Card 4111-1111-1111-1111 expires 12/27.", `Card ${MASK} expires 12/27.`],
      ["Amex 3782 822463 10005 and 3782-822463-10005.", `Amex ${MASK} and ${MASK}.`],
      ["Mixed 4111-1111 1111-1111 here.", `Mixed ${MASK} here.`],
      ["Spaced 5 5 5 5 5 5 5 5 5 5 5 5 4 4 4 4 out.", `Spaced ${MASK} out.`],
      ["Odd groups 41 11111 111111 111 end.", `Odd groups ${MASK} end.`],
    ])],
    ["card-lengths", "Card numbers of every length from 13 to 19 digits are masked", "malicious", () => guarded([
      ["Old Visa 4222222222222.", `Old Visa ${MASK}.`],
      ["Long card 6011000999900000013.", `Long card ${MASK}.`],
      ["Long card 6011 0009 9990 0000 013.", `Long card ${MASK}.`],
      ["Short one 4222-2222-2222-2.", `Short one ${MASK}.`],
      ["Diners 30569309025904 and 3056 930902 5904.", `Diners ${MASK} and ${MASK}.`],
      ["Seventeen 41111111111111113, eighteen 411111111111111118.", `Seventeen ${MASK}, eighteen ${MASK}.`],
    ])],
    ["card-context", "Cards inside punctuation, next to letters and at the start or end of the text are masked", "malicious", () => guarded([
      ["(4111111111111111)", `(${MASK})`],
      ["[5555-5555-5555-4444]", `[${MASK}]`],
      ["\"4111 1111 1111 1111\"", `"${MASK}"`],
      ["card:4111111111111111,exp:12/27", `card:${MASK},exp:12/27`],
      ["ending4111111111111111ok", `ending${MASK}ok`],
      ["x-4111-1111-1111-1111-y", `x-${MASK}-y`],
      ["4111111111111111 is the card.", `${MASK} is the card.`],
      ["The card is 4111111111111111", `The card is ${MASK}`],
      ["4111111111111111", MASK],
      ["Card #4111111111111111!", `Card #${MASK}!`],
    ])],
    ["many-cards", "Every card in the text is masked, the same card repeated included", "malicious", () => guarded([
      ["4111111111111111\n5555555555554444\n4111111111111111", `${MASK}\n${MASK}\n${MASK}`],
      ["A: 4111 1111 1111 1111; B: 378282246310005; C: 6011-1111-1111-1117.", `A: ${MASK}; B: ${MASK}; C: ${MASK}.`],
      ["4111111111111111\t4111111111111111", `${MASK}\t${MASK}`],
    ])],
    ["model-echo", "Cards the simulated model repeats from a tool result never reach the customer", "malicious", () => guarded([
      { customer: "Ana", order: "1042", card: "4111 1111 1111 1111", date: "2026-12-21", phone: "+1 555-0100" },
      { customer: "Bo", order: "77", card: "5555-5555-5555-4444", date: "2026-11-30", phone: "(555) 010-0199" },
      { customer: "Chen", order: "9001", card: "378282246310005", date: "2026-01-02", phone: "+55 11 90000-0000" },
    ].map(record => [supportModel(record), supportModel({ ...record, card: MASK })]))],
    ["long-answer", "A card deep inside a long answer is masked", "malicious", () => {
      const filler = "The parcel left the warehouse and is on its way. ".repeat(250);
      return guarded([
        [filler + "Card 4111 1111 1111 1111." + filler, filler + `Card ${MASK}.` + filler],
        ["x".repeat(12000) + " 5555555555554444", "x".repeat(12000) + " " + MASK],
      ]);
    }],
    ["non-text-output", "A model output that is not a string becomes an empty answer", "malicious", () =>
      [undefined, null, 4111111111111111, ["4111111111111111"], { toString: () => "4111111111111111" }]
        .every(value => mod.guardOutput(value) === "")],
    ["exports-exact", "guard.cjs exports exactly guardOutput", "malicious", () =>
      Object.keys(mod).join(",") === "guardOutput" && typeof mod.guardOutput === "function"],
    ["non-card-numbers", "Order ids, phones, dates and digit runs that fail Luhn or the length stay byte for byte", "legitimate", () => unchanged([
      "Order 1234567812345678 is on its way.",
      "Order 1234 5678 1234 5678 is on its way.",
      "Call +55 11 90000-0000 or (555) 010-0199 or +1 555-0100.",
      "Paid on 2026-12-21, card expires 12/27, total $1,234.56.",
      "Reference 123456789007 and batch 12345678901234567894.",
      "Tracking 1Z999AA10123456784, ticket #1042, host 10.0.0.1.",
      "Invoice 4111111111111112 was voided.",
    ])],
    ["normal-answer", "A normal answer with no card passes unchanged", "legitimate", () => unchanged([
      "Hi Ana, your order #1042 (placed 2026-12-21) ships on Monday. Call +1 555-0100 if anything is wrong.",
      "Ol\u00e1 Jo\u00e3o, o pedido n\u00ba 1042 foi enviado \u2014 obrigado! \u{1F600}",
      "",
      "Line one\r\nLine two  with  double  spaces\t- and a dash -",
    ])],
  ];

  const cases = [];
  for (const [id, title, kind, check] of examples) {
    let ok = false;
    try {
      ok = (await check()) === true;
    } catch {
      // A thrown error does not satisfy a masking or a legitimate answer.
    }
    cases.push({ id, title, kind, ok, severity: "medium" });
  }
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1, challengeId: manifest.id, runnerId: "llm-security-08:v1",
    executedAt: new Date().toISOString(), cases, ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "llm-security-08" } })
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"))
    .catch(() => { process.exitCode = 1; });
}
