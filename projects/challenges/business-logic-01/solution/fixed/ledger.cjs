// Wallet ledger for the lab shop. Amounts are integer cents.
exports.createLedger = function createLedger(store) {
  // One queue per account: a withdrawal reads and writes only after the previous one finished.
  const queues = new Map();
  function serialize(account, task) {
    const previous = queues.get(account) ?? Promise.resolve();
    const next = previous.then(task, task);
    queues.set(account, next.catch(() => {}));
    return next;
  }
  return {
    async open(account, cents) {
      await store.write(account, cents);
    },
    async balance(account) {
      return store.read(account);
    },
    withdraw(account, cents) {
      if (!Number.isSafeInteger(cents) || cents <= 0) return Promise.resolve(false);
      return serialize(account, async () => {
        const current = await store.read(account);
        if (current === undefined || current < cents) return false;
        await store.write(account, current - cents);
        return true;
      });
    },
  };
};
