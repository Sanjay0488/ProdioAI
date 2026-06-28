export interface SubscriptionPlan {
  code: 'starter' | 'professional' | 'enterprise';
  monthlyPrice: number;
  machineLimit: number;
}

export const subscriptionPlans: SubscriptionPlan[] = [
  { code: 'starter', monthlyPrice: 299, machineLimit: 10 },
  { code: 'professional', monthlyPrice: 999, machineLimit: 50 },
  { code: 'enterprise', monthlyPrice: 0, machineLimit: 9999 }
];
