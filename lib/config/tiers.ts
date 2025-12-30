export type TierName = 'free' | 'pro';

export interface TierLimits {
  name: TierName;
  displayName: string;
  maxProjects: number;
  maxApiCallsPerDay: number;
  maxViewsPerDay: number;
  features: {
    customDomain: boolean;
    imageSupport: boolean;
    advancedCustomization: boolean;
    prioritySupport: boolean;
    removeBranding: boolean;
  };
}

export const TIER_LIMITS: Record<TierName, TierLimits> = {
  free: {
    name: 'free',
    displayName: 'Free',
    maxProjects: 1,
    maxApiCallsPerDay: 100,
    maxViewsPerDay: 100,
    features: {
      customDomain: false,
      imageSupport: false,
      advancedCustomization: false,
      prioritySupport: false,
      removeBranding: false,
    },
  },
  pro: {
    name: 'pro',
    displayName: 'Pro',
    maxProjects: -1,
    maxApiCallsPerDay: -1,
    maxViewsPerDay: -1,
    features: {
      customDomain: true,
      imageSupport: true,
      advancedCustomization: true,
      prioritySupport: true,
      removeBranding: true,
    },
  },
};

export function getTierLimits(tierName: string): TierLimits {
  const tier = TIER_LIMITS[tierName as TierName];
  if (!tier) {
    return TIER_LIMITS.free;
  }
  return tier;
}

export function isUnlimited(limit: number): boolean {
  return limit === -1;
}
