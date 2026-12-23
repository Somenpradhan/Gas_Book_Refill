export const generateRefId = (prefix, stateCode = '') => {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  if (stateCode) {
    return `${prefix}-${stateCode.toUpperCase()}-${year}-${rand}`;
  }
  return `${prefix}-${year}-${rand}`;
};