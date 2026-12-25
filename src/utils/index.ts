/** Longest address that mail servers accept */
const MAX_EMAIL_LENGTH = 254;

/**
 * "local part@domain". Dots may only stand between other characters. The local part leaves out
 * characters such as "?" and "&": they are legal, but would add headers in a mailto: link.
 */
const EMAIL =
  /^(?=[^@]{1,64}@)[a-z0-9_%+'-]+(?:\.[a-z0-9_%+'-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{0,58}[a-z0-9])$/i;

const validateEmail = (email: string) =>
  email.length <= MAX_EMAIL_LENGTH && EMAIL.test(email);

/** Mail providers ignore the case of an address, so "A@x.com" is a duplicate of "a@x.com" */
const checkEmailExist = (email: string, emails: string[]) =>
  emails.some((existing) => existing.toLowerCase() === email.toLowerCase());

/** Leave out emails that are in `existing` or appear earlier in the list */
const uniqueEmails = (emails: string[], existing: string[]) => {
  const seen = new Set(existing.map((email) => email.toLowerCase()));
  return emails.filter((email) => {
    const key = email.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

/** Separate the emails in a text from everything else. `rest` is the text itself when it holds none. */
const extractEmails = (text: string) => {
  const words = text.split(/[\s,;]+/).filter(Boolean);
  const found = words.filter(validateEmail);
  const rest = words.filter((word) => !validateEmail(word)).join(" ");
  return { found, rest: found.length > 0 ? rest : text };
};

export { validateEmail, checkEmailExist, uniqueEmails, extractEmails };
