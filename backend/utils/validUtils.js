const isValidString = (value) =>
  typeof value === "string" && value.trim() !== "";
const isInteger = (value) =>
  typeof value === "number" && Number.isInteger(value);
const isValidPassword = (value) =>
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,16}$/.test(value);
const isValidHttpsUrl = (value) =>
  typeof value === "string" && value.startsWith("https");
const isUuid = (value) =>
  typeof value === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
const isNonNegativeIntString = (value) =>
  typeof value === "string" && /^\d+$/.test(value);

module.exports = {
  isValidString,
  isInteger,
  isValidPassword,
  isValidHttpsUrl,
  isUuid,
  isNonNegativeIntString,
};
