import { analyticsOrigin, isAnalyticsEligible } from "./analytics";
import { siteEnvironment } from "./site";

export const analyticsEnabled = process.env.NEXT_PUBLIC_ANALYTICS_ENABLED;
export const eligibleBuild = isAnalyticsEligible(
  siteEnvironment.mode,
  analyticsEnabled,
  analyticsOrigin,
);
