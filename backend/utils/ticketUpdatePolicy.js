export function staffPriorityUpdateRequested(user, body) {
  return ['agent', 'manager'].includes(user.role) && Boolean(body) && Object.hasOwn(body, 'priority');
}
