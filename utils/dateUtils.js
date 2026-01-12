const moment = require("moment-timezone");

const IST = "Asia/Kolkata";

// Normalize a provided calendar date to UTC midnight to avoid
// timezone-induced shifts when persisting Date-only fields.
// Example: input "2025-12-13" => Date("2025-12-13T00:00:00.000Z")
const getISTStartOfDay = (date) => {
  const m = moment(date);
  return new Date(Date.UTC(m.year(), m.month(), m.date()));
};

const format12Hour = (date) => {
  return moment(date).tz(IST).format("hh:mm A");
};

const calculateHours = (start, end) => {
  const diffMs = end - start;
  return +(diffMs / (1000 * 60 * 60)).toFixed(2);
};

module.exports = {
  getISTStartOfDay,
  format12Hour,
  calculateHours
};
