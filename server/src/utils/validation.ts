export class RequestValidationError extends Error {}
const invalid = (message: string): never => { throw new RequestValidationError(message); };
export const objectBody = (body: unknown): Record<string, unknown> => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return invalid('Expected a JSON object');
  return body as Record<string, unknown>;
};
export const credentials = (body: unknown, register = false) => {
  const { email, password } = objectBody(body);
  if (typeof email !== 'string' || typeof password !== 'string') return invalid('Email and password are required');
  const normalized = email.trim().toLowerCase();
  if (normalized.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) return invalid('Invalid email address');
  if (!password || Buffer.byteLength(password, 'utf8') > 72) {
    return invalid('Password must contain between 1 and 72 UTF-8 bytes');
  }
  if (register && password.length < 8) {
    return invalid('Password must be 8 or more characters for registration');
  }
  return { email: normalized, password };
};
export const isDateOnly = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
};
export const isHttpUrl = (value: string): boolean => {
  try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password; }
  catch { return false; }
};
export const isObjectId = (value: unknown): value is string => typeof value === 'string' && /^[a-f0-9]{24}$/i.test(value);
const textFields = new Set(['company', 'role', 'jdLink', 'notes', 'salaryRange', 'seniority', 'location', 'jobSource', 'contactName', 'contactEmail', 'nextAction', 'interviewMode']);
const arrayFields = new Set(['requiredSkills', 'niceToHaveSkills', 'resumeSuggestions']);
const dates = new Set(['nextActionDate', 'deadlineDate', 'interviewDate']);
const statuses = ['Applied', 'Phone Screen', 'Interview', 'Offer', 'Rejected'];
const priorities = ['High', 'Medium', 'Low'];
export const applicationFields = (body: unknown, creating = false): Record<string, unknown> => {
  const input = objectBody(body);
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (textFields.has(key)) {
      if (typeof value !== 'string') invalid(key + ' must be text');
      const str = (value as string).trim();
      if (str.length > (key === 'notes' ? 20000 : 2048)) invalid(key + ' is too long');
      if (['company', 'role'].includes(key) && !str) invalid(key + ' is required');
      if (key === 'jdLink' && str && !isHttpUrl(str)) invalid('Job link must be an HTTP or HTTPS URL');
      if (key === 'contactEmail' && str && (str.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str))) invalid('Invalid contact email');
      result[key] = str;
    } else if (arrayFields.has(key)) {
      if (!Array.isArray(value) || value.length > 100 || value.some(v => typeof v !== 'string' || v.length > 2048)) invalid(key + ' must be an array of at most 100 strings');
      result[key] = value;
    } else if (dates.has(key)) {
      if (value === '' || value === null) result[key] = null;
      else if (typeof value === 'string' && isDateOnly(value)) result[key] = value;
      else invalid(key + ' must be a valid YYYY-MM-DD date');
    } else if (key === 'dateApplied') {
      if (typeof value !== 'string' || !isDateOnly(value)) invalid('dateApplied must be a valid YYYY-MM-DD date');
      result[key] = value;
    } else if (key === 'status' || key === 'priority') {
      if (typeof value !== 'string' || !(key === 'status' ? statuses : priorities).includes(value)) invalid('Invalid ' + key);
      result[key] = value;
    } else if (key === 'isFavorite') {
      if (typeof value !== 'boolean') invalid('isFavorite must be a boolean');
      result[key] = value;
    }
  }
  if (creating && (!result.company || !result.role)) invalid('Company and role are required');
  if (!creating && !Object.keys(result).length) invalid('No application fields to update');
  return result;
};
