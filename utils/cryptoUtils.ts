
export const hashArrayBuffer = async (buf: ArrayBuffer): Promise<string> => {
  const digest = await crypto.subtle.digest("SHA-256", buf);
  const bytes = Array.from(new Uint8Array(digest));
  return bytes.map(b => b.toString(16).padStart(2, "0")).join("");
};
