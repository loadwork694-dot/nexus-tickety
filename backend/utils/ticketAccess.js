export function canAccessTicket(user, ticket) {
  if (user.role === 'manager') return true;
  if (user.role === 'customer') return String(ticket.customerId?._id || ticket.customerId) === String(user._id);
  return String(ticket.assignedAgentId?._id || ticket.assignedAgentId) === String(user._id)
    || Boolean(user.department && ticket.department?.toLowerCase() === user.department.toLowerCase());
}
