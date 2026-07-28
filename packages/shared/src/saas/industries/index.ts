import { cleaningIndustry } from "./cleaning.js";
import { landscapingIndustry } from "./landscaping.js";
import type { IndustryConfig, IndustryId } from "./types.js";

export type { IndustryConfig, IndustryId, IndustryServiceTemplate } from "./types.js";

export const INDUSTRY_CONFIGS: Record<IndustryId, IndustryConfig> = {
  CLEANING: cleaningIndustry,
  LANDSCAPING: landscapingIndustry
};

export function getIndustryConfig(industry: string): IndustryConfig {
  const key = industry as IndustryId;
  return INDUSTRY_CONFIGS[key] ?? cleaningIndustry;
}

export const LAUNCH_INDUSTRIES = Object.values(INDUSTRY_CONFIGS);
