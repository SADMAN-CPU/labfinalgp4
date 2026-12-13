
const Counter = require("../models/Counter");

async function generateTicketCode() {
  const counter = await Counter.findOneAndUpdate(
    { name: "ticket" },
    { $inc: { seq: 1 } },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true
    }
  );

  return `TCK-${String(counter.seq).padStart(4, "0")}`;
}

module.exports = generateTicketCode;
