export const isObjectId = (id) => typeof id === "string" && /^[a-f0-9]{24}$/i.test(id);
export const isText = (v, max) => typeof v === "string" && v.trim().length > 0 && v.length <= max;
