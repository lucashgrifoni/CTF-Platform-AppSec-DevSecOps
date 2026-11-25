const rates = new Map([["SAVE10", 10], ["EXTRA15", 15], ["FLASH20", 20]]);

exports.quote = function quote(subtotalCents, codes) {
  if (codes.length === 0) return subtotalCents;
  if (codes.length !== 1 || !rates.has(codes[0])) return null;
  return subtotalCents - Math.floor(subtotalCents * rates.get(codes[0]) / 100);
};
