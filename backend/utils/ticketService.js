import RoutingRule from '../models/RoutingRule.js';
import SlaPolicy from '../models/SlaPolicy.js';
import User from '../models/User.js';

export async function resolveTicketDefaults({ category, department = category, priority }) {
  const [policy, matchingRules] = await Promise.all([
    SlaPolicy.findOne({ priority }),
    RoutingRule.find({
      isActive: true,
      $and: [
        { $or: [{ category: null }, { category: category.toLowerCase() }] },
        { $or: [{ priority: null }, { priority }] },
        { $or: [{ department: null }, { department: department.toLowerCase() }] }
      ]
    }).sort({ updatedAt: -1 }).limit(100)
  ]);
  const rule = matchingRules.sort((left, right) => {
    const specificity = (item) => Number(Boolean(item.category)) + Number(Boolean(item.priority)) + Number(Boolean(item.department));
    return specificity(right) - specificity(left) || right.updatedAt - left.updatedAt;
  })[0];
  let assignedAgentId = null;
  if (rule?.agentId) {
    const agent = await User.findOne({ _id: rule.agentId, role: { $in: ['agent', 'manager'] }, isActive: true });
    if (agent) assignedAgentId = agent._id;
  }
  return {
    assignedAgentId,
    department,
    slaDueAt: policy ? new Date(Date.now() + policy.responseTimeMinutes * 60_000) : null
  };
}
