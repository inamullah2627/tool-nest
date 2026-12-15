export const analyticsOrigin = "https://spiffytool.com";
export const analyticsMeasurementId = "G-HMPYSCWGQ2";

export function isAnalyticsEligible(
  mode: string,
  enabled: string | undefined,
  origin: string,
) {
  return mode === "release" && enabled === "true" && origin === analyticsOrigin;
}
