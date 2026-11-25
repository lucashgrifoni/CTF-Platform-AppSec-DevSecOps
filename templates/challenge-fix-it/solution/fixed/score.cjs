exports.acceptScore = function acceptScore(value) {
  return Number.isInteger(value) && value >= 0 && value <= 10;
};
