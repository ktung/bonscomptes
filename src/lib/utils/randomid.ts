import { customAlphabet, urlAlphabet } from "nanoid";

// @see https://github.com/ai/nanoid?tab=readme-ov-file#custom-alphabet-or-size
export const randomId = () => {
  const nanoid = customAlphabet(urlAlphabet, 21);
  return nanoid();
};
