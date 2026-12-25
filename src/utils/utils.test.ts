import { describe, expect, it } from "vitest";
import { validateEmail } from "./index";

describe("validateEmail", () => {
  it.each([
    "a@x.com", "first.last+tag@sub.example.co.uk", "o'brien@example.ie", "user_1%x@my-site.com",
    "a@xn--80akhbyknj4f.xn--p1ai", "1@2.info",
  ])("accepts %s", (email) => expect(validateEmail(email)).toBe(true));

  it.each([
    "", "a", "a@", "@x.com", "a@x", "a@x.c", "a b@x.com", "a@b@x.com", "a@x..com", "a@.x.com", "a@x.com.",
    "a@-x.com", "a@x-.com", ".a@x.com", "a.@x.com", "a..b@x.com", "a@1.2.3.45", "<a@x.com>", "a@x.com\n",
    "a@x.com\r\nBcc: b@y.com", "a@x.com?bcc=b@y.com", "x?bcc=b@y.com", "a@x.com,b@y.com", '"a"@x.com',
    `${"a".repeat(65)}@x.com`, `a@${"b".repeat(64)}.com`, `a@${"bbbbbbbbb.".repeat(26)}com`,
  ])("rejects %j", (email) => expect(validateEmail(email)).toBe(false));

  it.each(["a".repeat(200000), `a@${"a.".repeat(100000)}`, `a@${"a-".repeat(100000)}`, `${"a.".repeat(100000)}@`])(
    "answers at once for long text",
    (text) => {
      const start = performance.now();
      expect(validateEmail(text)).toBe(false);
      expect(performance.now() - start).toBeLessThan(50);
    }
  );
});
