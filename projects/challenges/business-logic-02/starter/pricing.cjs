const rates = new Map([["SAVE10", 10], ["EXTRA15", 15], ["FLASH20", 20]]);

exports.quote = function quote(subtotalCents, codes) {
  let discount = 0;
  for (const code of codes) {
    const percent = rates.get(code) ?? 0;
    discount += Math.floor(subtotalCents * percent / 100);
  }
  return Math.max(0, subtotalCents - discount);
};
