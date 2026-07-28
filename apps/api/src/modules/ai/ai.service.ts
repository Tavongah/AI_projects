import { AIProvider } from "@prisma/client";
import {
  aiExtractedBusinessSchema,
  aiOnboardingMessageSchema,
  type AiExtractedBusiness
} from "@gigflow/shared";
import { prisma } from "../../config/prisma.js";
import { AppError } from "../../lib/errors.js";
import { env } from "../../config/env.js";
import { getAiProvider } from "./openai.provider.js";
import type { AiMessage } from "./ai.provider.js";

const ONBOARDING_SYSTEM_PROMPT = `You are a business onboarding assistant for a white-label service business platform.
Extract structured business information from the owner's description.
Respond ONLY with valid JSON matching this schema:
{
  "businessName": string,
  "industry": "CLEANING" | "LANDSCAPING",
  "description": string,
  "phoneNumber": string,
  "email": string,
  "addressLine1": string,
  "city": string,
  "region": string,
  "postalCode": string,
  "country": "US",
  "serviceAreas": string[],
  "businessHours": { [day: string]: { open: string, close: string, closed: boolean } },
  "services": [{ "name": string, "description"?: string, "pricingType": "FIXED"|"HOURLY"|"STARTING_AT"|"QUOTE_REQUIRED", "priceCents"?: number, "durationMinutes"?: number }],
  "brandTone": string,
  "brandPrimaryColor": "#hex",
  "brandSecondaryColor": "#hex",
  "heroHeadline": string,
  "heroSubheadline"?: string,
  "heroCtaText": string,
  "aboutContent": string,
  "faqs": [{ "question": string, "answer": string }],
  "cancellationPolicy": string,
  "contactEmail": string,
  "contactPhone": string
}
Never generate code, React, or JavaScript. Only structured JSON data.`;

function fallbackExtraction(message: string, industry: "CLEANING" | "LANDSCAPING"): AiExtractedBusiness {
  const nameMatch = message.match(/(?:called|named|is)\s+([A-Z][A-Za-z0-9\s&'-]{2,60})/i);
  const businessName = nameMatch?.[1]?.trim() ?? "My Service Business";
  return aiExtractedBusinessSchema.parse({
    businessName,
    industry,
    description: message.slice(0, 500),
    phoneNumber: "555-0100",
    email: "contact@example.com",
    addressLine1: "123 Main Street",
    city: "New Haven",
    region: "CT",
    postalCode: "06510",
    country: "US",
    serviceAreas: ["Local area"],
    businessHours: {
      monday: { open: "09:00", close: "17:00", closed: false },
      tuesday: { open: "09:00", close: "17:00", closed: false },
      wednesday: { open: "09:00", close: "17:00", closed: false },
      thursday: { open: "09:00", close: "17:00", closed: false },
      friday: { open: "09:00", close: "17:00", closed: false },
      saturday: { open: "10:00", close: "14:00", closed: false },
      sunday: { open: "00:00", close: "00:00", closed: true }
    },
    services: [
      {
        name: industry === "CLEANING" ? "Regular Cleaning" : "Lawn Maintenance",
        description: "Professional service",
        pricingType: "FIXED",
        priceCents: 15000,
        durationMinutes: 120
      }
    ],
    brandTone: "Professional and friendly",
    brandPrimaryColor: "#2563eb",
    brandSecondaryColor: "#1e40af",
    heroHeadline: `Welcome to ${businessName}`,
    heroSubheadline: "Trusted local service professionals",
    heroCtaText: "Book a Service",
    aboutContent: message,
    faqs: [
      { question: "What areas do you serve?", answer: "We serve the local community." },
      { question: "How do I book?", answer: "Use our online booking form." }
    ],
    cancellationPolicy: "Please provide 24 hours notice to cancel or reschedule.",
    contactEmail: "contact@example.com",
    contactPhone: "555-0100"
  });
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

  try {
    if (env.OPENAI_API_KEY) {
      const provider = getAiProvider();
      const history: AiMessage[] = [
        { role: "system", content: ONBOARDING_SYSTEM_PROMPT },
        ...conversation.messages.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content
        })),
        { role: "user", content: message }
      ];
      const result = await provider.complete(history, { json: true });
      const parsed = JSON.parse(result.content);
      extracted = aiExtractedBusinessSchema.parse(parsed);
      assistantContent = "I've extracted your business details. Please review and approve before saving.";
      await prisma.aIMessage.create({
        data: {
          conversationId: conversation.id,
          role: "assistant",
          content: assistantContent,
          tokenCount: result.tokenCount
        }
      });
    } else {
      extracted = fallbackExtraction(message, business.industry);
      assistantContent =
        "I've prepared a draft from your description (demo mode — set OPENAI_API_KEY for live AI). Please review and approve.";
      await prisma.aIMessage.create({
        data: { conversationId: conversation.id, role: "assistant", content: assistantContent }
      });
    }
  } catch {
    extracted = fallbackExtraction(message, business.industry);
    assistantContent = "I prepared a draft using safe defaults. Please review and edit before saving.";
    await prisma.aIMessage.create({
      data: { conversationId: conversation.id, role: "assistant", content: assistantContent }
    });
  }

  return { extracted, assistantMessage: assistantContent, requiresApproval: true };
}

export async function applyOnboardingExtraction(
  businessId: string,
  userId: string,
  rawInput: unknown
) {
  const extracted = aiExtractedBusinessSchema.parse(rawInput);

  await prisma.businessMembership.findUniqueOrThrow({
    where: { businessId_userId: { businessId, userId } }
  });

  await prisma.$transaction(async (tx) => {
    await tx.business.update({
      where: { id: businessId },
      data: {
        name: extracted.businessName,
        description: extracted.description,
        phoneNumber: extracted.contactPhone,
        email: extracted.contactEmail,
        addressLine1: extracted.addressLine1,
        city: extracted.city,
        region: extracted.region,
        postalCode: extracted.postalCode,
        country: extracted.country,
        brandTone: extracted.brandTone,
        brandPrimaryColor: extracted.brandPrimaryColor,
        brandSecondaryColor: extracted.brandSecondaryColor,
        heroHeadline: extracted.heroHeadline,
        heroSubheadline: extracted.heroSubheadline,
        heroCtaText: extracted.heroCtaText,
        aboutContent: extracted.aboutContent,
        businessHours: extracted.businessHours
      }
    });

    await tx.serviceArea.deleteMany({ where: { businessId } });
    for (const area of extracted.serviceAreas) {
      await tx.serviceArea.create({ data: { businessId, name: area } });
    }

    await tx.service.deleteMany({ where: { businessId } });
    for (const [index, svc] of extracted.services.entries()) {
      await tx.service.create({
        data: {
          businessId,
          name: svc.name,
          description: svc.description,
          pricingType: svc.pricingType,
          priceCents: svc.priceCents,
          durationMinutes: svc.durationMinutes,
          sortOrder: index
        }
      });
    }

    await tx.websiteSection.updateMany({
      where: { businessId, type: "FAQ" },
      data: { content: { items: extracted.faqs } }
    });

    await tx.businessPolicy.upsert({
      where: { businessId_type: { businessId, type: "CANCELLATION" } },
      create: {
        businessId,
        type: "CANCELLATION",
        title: "Cancellation Policy",
        content: extracted.cancellationPolicy
      },
      update: { content: extracted.cancellationPolicy }
    });
  });

  return getBusinessWithWebsite(businessId);
}

export async function processAssistantMessage(
  businessId: string,
  userId: string,
  rawInput: unknown
) {
  const { message } = aiOnboardingMessageSchema.parse(rawInput);
  const lower = message.toLowerCase();
  const preview: Record<string, unknown> = {};

  if (lower.includes("color") && lower.includes("navy")) {
    preview.brandPrimaryColor = "#1e3a5f";
  }
  if (lower.includes("faq")) {
    preview.faqs = [
      { question: "Do you bring supplies?", answer: "Yes, we bring all necessary supplies." },
      { question: "Are you insured?", answer: "Yes, we are fully insured." }
    ];
  }

  return {
    assistantMessage: "Here's a preview of the proposed changes. Approve to apply.",
    preview,
    requiresApproval: Object.keys(preview).length > 0
  };
}

async function getBusinessWithWebsite(businessId: string) {
  return prisma.business.findUniqueOrThrow({
    where: { id: businessId },
    include: {
      services: true,
      serviceAreas: true,
      websiteSections: { orderBy: { sortOrder: "asc" } },
      policies: true
    }
  });
}
