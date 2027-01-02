// import type { TraderAccountError } from "../../../store/features/TraderAccount/userStoredata";

export const getErrorMessages = (error?:null| string|string[]) => {
  if (!error) {
    return [];
  }

  if (typeof error === "string") {
    return error.trim() ? [error] : [];
  }

  if (Array.isArray(error)) {
    return error.filter((message) => message.trim());
  }

  return Object.entries(error).flatMap(([field, value]) => {
    const messages = Array.isArray(value) ? value : [value];

    return messages
      .filter((message) => message.trim())
      .map((message) => `${field}: ${message}`);
  });
};

export const hasErrorValue = (error?:null| string|string[]) => getErrorMessages(error).length > 0;
