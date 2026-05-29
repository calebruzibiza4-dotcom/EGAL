export function validateReportPayload(payload) {
  if (!payload || typeof payload !== 'object') {
    return 'Invalid report payload.';
  }
  if (!payload.location || typeof payload.location !== 'string' || payload.location.trim().length < 3) {
    return 'Reporter location is required.';
  }
  if (!payload.description || typeof payload.description !== 'string' || payload.description.trim().length < 20) {
    return 'Report description must be at least 20 characters.';
  }
  const anonymousValue = payload.anonymous;
  const allowedAnonymous = anonymousValue === true || anonymousValue === false || anonymousValue === 'true' || anonymousValue === 'false';
  if (!allowedAnonymous) {
    return 'The anonymous field must be true or false.';
  }
  return null;
}
