const KEY = "oauth_nonce";

/** Random value kept in this browser: the sign-in code only works together with it. */
export const createOAuthNonce = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const nonce = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  sessionStorage.setItem(KEY, nonce);
  return nonce;
};

/** Read the nonce and forget it. */
export const takeOAuthNonce = () => {
  const nonce = sessionStorage.getItem(KEY);
  sessionStorage.removeItem(KEY);
  return nonce;
};
