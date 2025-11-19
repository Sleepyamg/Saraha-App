import CryptoJS from "crypto-js";
export const encryption = (text) => {
  if (!text) return "";
  if (!process.env.CRYPTO_KEY) throw new Error("CRYPTO_KEY is not set");

  // AES encrypt and output Base64
  return CryptoJS.AES.encrypt(text, process.env.CRYPTO_KEY).toString();
};

export const decryption = (cipherText) => {
  if (!cipherText) return "";
  if (!process.env.CRYPTO_KEY) throw new Error("CRYPTO_KEY is not set");

  // AES decrypt and output UTF-8
  return CryptoJS.AES.decrypt(cipherText, process.env.CRYPTO_KEY).toString(
    CryptoJS.enc.Utf8
  );
};
