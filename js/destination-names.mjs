export const normalize = (value) => value.normalize("NFD")
  .replace(/\p{M}/gu, "")
  .toLowerCase()
  .trim();
