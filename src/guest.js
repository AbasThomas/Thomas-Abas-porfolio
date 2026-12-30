/**
 * Who this letter is for. Send someone `/?to=Ada` and the envelope is addressed to them.
 * `/#to-ada` does the same where a query string can't be used. The name is read and cleaned
 * by the small script in index.html, because the envelope is addressed before this file loads.
 */
export const guest = window.letterTo ?? "";
