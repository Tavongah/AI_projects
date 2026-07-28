import { AIProvider } from "@prisma/client";
import {
  aiExtractedBusinessSchema,
  aiOnboardingMessageSchema,
  getIndustryConfig,
  getLocaleProfile,
  getWebsiteTheme,
  websitePatchesSchema,
  type AiExtractedBusiness,
  type WebsitePatch
} from "@gigflow/shared";
import { prisma } from "../../config/prisma.js";
import { env } from "../../config/env.js";
import { getAiProvider } from "./openai.provider.js";
import type { AiMessage } from "./ai.provider.js";
import { applyWebsitePatches, getWebsiteDocument } from "../website/website.document.js";

function buildOnboardingSystemPrompt(industry: string, country: string) {
  const config = getIndustryConfig(industry);
  const locale = getLocaleProfile(country);
  return `You are the AI website builder for a service-business platform.
The owner describes their business conversationally. You extract structured website and app configuration.

${config.aiPromptFragment}

Locale defaults for country ${locale.country}:
- currency: ${locale.currency}
- locale: ${locale.locale}
- timezone: ${locale.timezone}
- address region label: ${locale.regionLabel}
- postal label: ${locale.postalLabel}
- default booking CTA: ${locale.bookingCtaDefault}

Respond ONLY with valid JSON:
{
  "assistantMessage": string,
  "followUpQuestion"?: string,
  "stage": "identity"|"services"|"branding"|"content"|"review"|"complete",
  "extracted": { ...full business extraction when enough info exists... },
  "patches": [ validated website patch objects ]
}

Allowed patch ops: setBrand, setTheme, setProfile, setHero, updateSection, reorderSections,
replaceServices, replaceServiceAreas, setFaqs, setPolicy, setBusinessHours.

Never generate code, React, HTML, or SQL. Only structured JSON for approved components.
Prefer personalized brand colors, themeId, layoutFamily and heroVariant — avoid identical defaults for every business.
Ask only necessary follow-up questions. Keep assistantMessage short and helpful.`;
}

function extractionToPatches(extracted: AiExtractedBusiness): WebsitePatch[] {
  const industry = getIndustryConfig(extracted.industry);
  const theme = getWebsiteTheme(industry.defaultThemeId);
  return [
    {
      op: "setProfile",
      businessName: extracted.businessName,
      description: extracted.description,
      phoneNumber: extracted.contactPhone,
      email: extracted.contactEmail,
      addressLine1: extracted.addressLine1,
      city: extracted.city,
      region: extracted.region,
      postalCode: extracted.postalCode,
      country: extracted.country,
      industry: extracted.industry
    },
    {
      op: "setBrand",
      brandPrimaryColor: extracted.brandPrimaryColor,
      brandSecondaryColor: extracted.brandSecondaryColor,
      brandTone: extracted.brandTone
    },
    {
      op: "setTheme",
      themeId: industry.defaultThemeId,
      layoutFamily: industry.layoutFamily ?? theme.defaultLayoutFamily,
      heroVariant: industry.heroVariant ?? theme.defaultHeroVariant
    },
    {
      op: "setHero",
      heroHeadline: extracted.heroHeadline,
      heroSubheadline: extracted.heroSubheadline,
      heroCtaText: extracted.heroCtaText,
      aboutContent: extracted.aboutContent
    },
    {
      op: "replaceServices",
      services: extracted.services
    },
    {
      op: "replaceServiceAreas",
      areas: extracted.serviceAreas
    },
    {
      op: "setFaqs",
      items: extracted.faqs
    },
    {
      op: "setPolicy",
      type: "CANCELLATION",
      title: "Cancellation Policy",
      content: extracted.cancellationPolicy
    },
    {
      op: "setBusinessHours",
      businessHours: extracted.businessHours
    },
    {
      op: "updateSection",
      type: "BOOKING_CTA",
      enabled: true,
      content: {
        title: "Ready to get started?",
        body: "Book online in a few minutes — we will confirm shortly.",
        ctaText: extracted.heroCtaText
      }
    },
    {
      op: "updateSection",
      type: "CONTACT",
      enabled: true,
      content: {
        title: "Contact",
        body: `Reach us at ${extracted.contactEmail} or ${extracted.contactPhone}.`,
        showForm: true
      }
    }
  ];
}

function fallbackExtraction(
  message: string,
  industry: "CLEANING" | "LANDSCAPING",
  country: string
): AiExtractedBusiness {
  const config = getIndustryConfig(industry);
  const locale = getLocaleProfile(country);
  const nameMatch = message.match(/(?:called|named|is|run)\s+([A-Z][A-Za-z0-9\s&'-]{2,60})/i);
  const businessName = nameMatch?.[1]?.trim() ?? `My ${config.label} Business`;
  const premium = /premium|elegant|luxury|high-end/i.test(message);
  const cityMatch = message.match(/\bin\s+([A-Z][A-Za-z\s-]{2,40})(?:,|\.|$)/);
  const city = cityMatch?.[1]?.trim() ?? (locale.country === "GB" ? "London" : "New Haven");

  return aiExtractedBusinessSchema.parse({
    businessName,
    industry,
    description: message.slice(0, 500),
    phoneNumber: locale.country === "GB" ? "02079460000" : "555-0100",
    email: "contact@example.com",
    addressLine1: locale.country === "GB" ? "10 High Street" : "123 Main Street",
    city,
    region: locale.country === "GB" ? "Greater London" : "CT",
    postalCode: locale.country === "GB" ? "SW1A 1AA" : "06510",
    country: locale.country,
    serviceAreas: [city, "Nearby areas"],
    businessHours: {
      monday: { open: "09:00", close: "17:00", closed: false },
      tuesday: { open: "09:00", close: "17:00", closed: false },
      wednesday: { open: "09:00", close: "17:00", closed: false },
      thursday: { open: "09:00", close: "17:00", closed: false },
      friday: { open: "09:00", close: "17:00", closed: false },
      saturday: { open: "10:00", close: "14:00", closed: false },
      sunday: { open: "00:00", close: "00:00", closed: true }
    },
    services: config.suggestedServices,
    brandTone: premium ? "Premium, calm, and refined" : config.brandTone,
    brandPrimaryColor: premium ? "#111827" : config.defaultBrandPrimary,
    brandSecondaryColor: premium ? "#c9a227" : config.defaultBrandSecondary,
    heroHeadline: premium ? `${businessName} — premium ${config.label.toLowerCase()}` : config.heroHeadline,
    heroSubheadline: config.heroSubheadline,
    heroCtaText: locale.bookingCtaDefault.includes("clean") && industry === "CLEANING"
      ? locale.bookingCtaDefault
      : config.heroCtaText,
    aboutContent: `${message}\n\n${config.aboutSeed}`,
    faqs: config.suggestedFaqs,
    cancellationPolicy: "Please provide 24 hours notice to cancel or reschedule.",
    contactEmail: "contact@example.com",
    contactPhone: locale.country === "GB" ? "02079460000" : "555-0100"
  });
}

function inferAssistantPatches(message: string, industry: string): WebsitePatch[] {
  const lower = message.toLowerCase();
  const patches: WebsitePatch[] = [];

  if (lower.includes("black") && lower.includes("gold")) {
    patches.push({
      op: "setBrand",
      brandPrimaryColor: "#111827",
      brandSecondaryColor: "#c9a227",
      brandTone: "Premium black and gold"
    });
    patches.push({
      op: "setTheme",
      themeId: "PREMIUM",
      layoutFamily: "EDITORIAL",
      heroVariant: "SPLIT"
    });
  } else if (lower.includes("navy")) {
    patches.push({ op: "setBrand", brandPrimaryColor: "#1e3a5f", brandSecondaryColor: "#0f2744" });
  }

  if (lower.includes("premium") || lower.includes("more professional") || lower.includes("elegant")) {
    patches.push({
      op: "setTheme",
      themeId: "PREMIUM",
      layoutFamily: "EDITORIAL",
      heroVariant: "SPLIT"
    });
  }

  if (lower.includes("less crowded") || lower.includes("minimal")) {
    patches.push({
      op: "setTheme",
      themeId: "MINIMAL",
      layoutFamily: "MINIMAL_STACK",
      heroVariant: "MINIMAL"
    });
    patches.push({
      op: "updateSection",
      type: "GALLERY",
      enabled: false
    });
  }

  if (lower.includes("office cleaning") || (lower.includes("add") && lower.includes("office"))) {
    patches.push({
      op: "replaceServices",
      services: [
        ...getIndustryConfig(industry).suggestedServices,
        {
          name: "Office cleaning",
          description: "Reliable commercial cleaning for offices and workspaces.",
          pricingType: "QUOTE_REQUIRED",
          priceCents: null,
          durationMinutes: 180
        }
      ]
    });
  }

  if (lower.includes("faq")) {
    patches.push({
      op: "setFaqs",
      items: getIndustryConfig(industry).suggestedFaqs
    });
  }

  if (lower.includes("get a free quote") || lower.includes("free quote")) {
    patches.push({
      op: "setHero",
      heroCtaText: "Get a Free Quote"
    });
    patches.push({
      op: "updateSection",
      type: "BOOKING_CTA",
      content: { ctaText: "Get a Free Quote", title: "Request a quote", body: "Tell us about your project." }
    });
  }

  if (lower.includes("testimonials") && lower.includes("above") && lower.includes("booking")) {
    patches.push({
      op: "reorderSections",
      order: [
        "HEADER",
        "HERO",
        "ABOUT",
        "SERVICES",
        "PRICING",
        "SERVICE_AREAS",
        "GALLERY",
        "TESTIMONIALS",
        "BOOKING_CTA",
        "FAQ",
        "CONTACT",
        "FOOTER"
      ]
    });
  }

  if (lower.includes("about") && lower.includes("experience")) {
    patches.push({
      op: "updateSection",
      type: "ABOUT",
      enabled: true,
      content: {
        title: "About us",
        body: "With ten years of experience, we deliver consistent results and clear communication.",
        highlights: ["10 years experience", "Insured", "Locally trusted"]
      }
    });
    patches.push({
      op: "setHero",
      aboutContent: "With ten years of experience, we deliver consistent results and clear communication."
    });
  }

  return patches;
}

export async function processOnboardingMessage(
  businessId: string,
  userId: string,
  rawInput: unknown
) {
  const { message } = aiOnboardingMessageSchema.parse(rawInput);
  const business = await prisma.business.findUniqueOrThrow({ where: { id: businessId } });

  let conversation = await prisma.aIConversation.findFirst({
    where: { businessId, userId, purpose: "onboarding" },
    include: { messages: { orderBy: { createdAt: "asc" } } }
  });

  if (!conversation) {
    conversation = await prisma.aIConversation.create({
      data: {
        businessId,
        userId,
        purpose: "onboarding",
        provider: AIProvider.OPENAI
      },
      include: { messages: true }
    });
  }

  await prisma.aIMessage.create({
    data: { conversationId: conversation.id, role: "user", content: message }
  });

  let extracted: AiExtractedBusiness;
  let assistantContent: string;
  let followUpQuestion: string | undefined;
  let stage: string = "review";
  let patches: WebsitePatch[] = [];

  try {
    if (env.OPENAI_API_KEY) {
      const provider = getAiProvider();
      const history: AiMessage[] = [
        {
          role: "system",
          content: buildOnboardingSystemPrompt(business.industry, business.country)
        },
        ...conversation.messages.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content
        })),
        { role: "user", content: message }
      ];
      const result = await provider.complete(history, { json: true });
      const parsed = JSON.parse(result.content) as {
        assistantMessage?: string;
        followUpQuestion?: string;
        stage?: string;
        extracted?: unknown;
        patches?: unknown;
      };

      if (parsed.extracted) {
        extracted = aiExtractedBusinessSchema.parse(parsed.extracted);
        patches = extractionToPatches(extracted);
      } else {
        extracted = fallbackExtraction(message, business.industry, business.country);
        patches = extractionToPatches(extracted);
      }

      if (Array.isArray(parsed.patches) && parsed.patches.length > 0) {
        const validated = websitePatchesSchema.safeParse({ patches: parsed.patches });
        if (validated.success) {
          patches = validated.data.patches;
        }
      }

      assistantContent =
        parsed.assistantMessage ??
        "I've drafted your website structure and branding. Review the preview, then approve to save.";
      followUpQuestion = parsed.followUpQuestion;
      stage = parsed.stage ?? "review";

      await prisma.aIMessage.create({
        data: {
          conversationId: conversation.id,
          role: "assistant",
          content: assistantContent,
          tokenCount: result.tokenCount,
          metadata: { stage, patchCount: patches.length }
        }
      });
    } else {
      extracted = fallbackExtraction(message, business.industry, business.country);
      patches = extractionToPatches(extracted);
      assistantContent =
        "I've generated a first website draft from your description (demo mode). Review the live preview, then approve.";
      followUpQuestion = "Want different colors, services, or a more premium look?";
      stage = "review";
      await prisma.aIMessage.create({
        data: {
          conversationId: conversation.id,
          role: "assistant",
          content: assistantContent,
          metadata: { stage, demo: true }
        }
      });
    }
  } catch {
    extracted = fallbackExtraction(message, business.industry, business.country);
    patches = extractionToPatches(extracted);
    assistantContent = "I prepared a safe draft using industry defaults. Review and edit before saving.";
    stage = "review";
    await prisma.aIMessage.create({
      data: { conversationId: conversation.id, role: "assistant", content: assistantContent }
    });
  }

  const document = await getWebsiteDocument(businessId, { includeDisabledSections: true });

  return {
    extracted,
    patches,
    preview: {
      summary: `Will update branding, ${patches.filter((p) => p.op === "replaceServices").length ? "services, " : ""}content sections and booking CTA.`,
      affectedSections: ["HERO", "ABOUT", "SERVICES", "FAQ", "BOOKING_CTA", "CONTACT"],
      affectsBookings: false
    },
    document,
    assistantMessage: assistantContent,
    followUpQuestion,
    stage,
    requiresApproval: true
  };
}

export async function applyOnboardingExtraction(
  businessId: string,
  userId: string,
  rawInput: unknown
) {
  const body = rawInput as { patches?: unknown; extracted?: unknown };

  if (body.patches) {
    return applyWebsitePatches(
      businessId,
      userId,
      {
        patches: body.patches,
        summary: "AI onboarding apply",
        affectedSections: ["HERO", "ABOUT", "SERVICES", "FAQ", "BOOKING_CTA"]
      },
      { source: "onboarding" }
    );
  }

  const extracted = aiExtractedBusinessSchema.parse(body.extracted ?? rawInput);
  const patches = extractionToPatches(extracted);
  return applyWebsitePatches(
    businessId,
    userId,
    {
      patches,
      summary: "AI onboarding extraction applied",
      affectedSections: ["HERO", "ABOUT", "SERVICES", "FAQ", "BOOKING_CTA"]
    },
    { source: "onboarding" }
  );
}

export async function processAssistantMessage(
  businessId: string,
  userId: string,
  rawInput: unknown
) {
  const { message } = aiOnboardingMessageSchema.parse(rawInput);
  const business = await prisma.business.findUniqueOrThrow({ where: { id: businessId } });

  let conversation = await prisma.aIConversation.findFirst({
    where: { businessId, userId, purpose: "editor" },
    include: { messages: { orderBy: { createdAt: "asc" } } }
  });

  if (!conversation) {
    conversation = await prisma.aIConversation.create({
      data: {
        businessId,
        userId,
        purpose: "editor",
        provider: AIProvider.OPENAI
      },
      include: { messages: true }
    });
  }

  await prisma.aIMessage.create({
    data: { conversationId: conversation.id, role: "user", content: message }
  });

  let patches = inferAssistantPatches(message, business.industry);
  let assistantMessage =
    patches.length > 0
      ? "Here's what I will change. Review the preview, then approve to apply."
      : "Tell me what to change — for example theme, colors, services, section order, or CTA text.";

  if (env.OPENAI_API_KEY) {
    try {
      const provider = getAiProvider();
      const result = await provider.complete(
        [
          {
            role: "system",
            content: `${buildOnboardingSystemPrompt(business.industry, business.country)}
You are editing an existing website. Return patches only for the requested changes.`
          },
          { role: "user", content: message }
        ],
        { json: true }
      );
      const parsed = JSON.parse(result.content) as {
        assistantMessage?: string;
        patches?: unknown;
      };
      if (Array.isArray(parsed.patches) && parsed.patches.length > 0) {
        const validated = websitePatchesSchema.safeParse({ patches: parsed.patches });
        if (validated.success) {
          patches = validated.data.patches;
        }
      }
      if (parsed.assistantMessage) assistantMessage = parsed.assistantMessage;
    } catch {
      // keep heuristic patches
    }
  }

  await prisma.aIMessage.create({
    data: {
      conversationId: conversation.id,
      role: "assistant",
      content: assistantMessage,
      metadata: { patchCount: patches.length }
    }
  });

  const affectedSections = patches.flatMap((patch) => {
    if (patch.op === "updateSection") return [patch.type];
    if (patch.op === "setFaqs") return ["FAQ" as const];
    if (patch.op === "setHero") return ["HERO" as const, "ABOUT" as const];
    if (patch.op === "reorderSections") return patch.order;
    return [];
  });

  return {
    assistantMessage,
    patches,
    preview: {
      summary: assistantMessage,
      affectedSections: [...new Set(affectedSections)],
      affectsBookings: patches.some((p) => p.op === "replaceServices")
    },
    requiresApproval: patches.length > 0
  };
}

export async function applyAssistantPatches(
  businessId: string,
  userId: string,
  rawInput: unknown
) {
  return applyWebsitePatches(businessId, userId, rawInput, { source: "assistant" });
}
