import { randomBytes } from "node:crypto";

const generateOrderNumber = (): string => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const randomId = randomBytes(8).toString("hex").toUpperCase();

  return `ORD-${timestamp}-${randomId}`;
};

export default generateOrderNumber;
