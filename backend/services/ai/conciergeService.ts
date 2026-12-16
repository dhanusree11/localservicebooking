import { db } from '../../data/store.ts';
import type { ConciergeResponse, UrgencyLevel } from '../../types.ts';
import { GEMINI_TEXT_MODEL, getGeminiClient, withTimeout } from './geminiClient.ts';
import { recommendProviders } from './providerMatchService.ts';

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

interface ConciergeInput {
  message: string;
  history?: ChatTurn[];
  area?: string;
}

const KEYWORD_MAP: Array<{ slug: string; keywords: string[]; defaultTask: string }> = [
  { slug: 'plumbing', keywords: ['leak', 'sink', 'pipe', 'faucet', 'drain', 'toilet', 'clog', 'plumb', 'water drip'], defaultTask: 'Kitchen sink leak repair' },
  { slug: 'ac-hvac', keywords: ['ac', 'air condition', 'cool', 'hvac', 'thermostat', 'vent', 'heat pump', 'blowing warm'], defaultTask: 'AC not cooling diagnostic' },
  { slug: 'electrical', keywords: ['breaker', 'outlet', 'spark', 'electric', 'light', 'switch', 'power', 'wiring', 'gfci'], defaultTask: 'Circuit breaker diagnostics' },
  { slug: 'deep-cleaning', keywords: ['clean', 'sanitize', 'grease', 'dust', 'move out', 'deep clean', 'maid'], defaultTask: 'Full 2BR apartment deep clean' },
  { slug: 'appliance-repair', keywords: ['fridge', 'refrigerator', 'washer', 'dryer', 'dishwasher', 'oven', 'stove', 'appliance'], defaultTask: 'Appliance diagnostic & repair' },
  { slug: 'carpentry', keywords: ['cabinet', 'door', 'wood', 'hinge', 'shelf', 'trim', 'carpenter'], defaultTask: 'Cabinet hinge & drawer track fix' },
  { slug: 'painting', keywords: ['paint', 'wall', 'drywall', 'ceiling stain', 'trim'], defaultTask: 'Accent wall & trim refresh' },
  { slug: 'pest-control', keywords: ['ant', 'roach', 'pest', 'mouse', 'rodent', 'termite', 'bug'], defaultTask: 'Kitchen ant & roach gel barrier' },
  { slug: 'smart-home', keywords: ['wifi', 'wi-fi', 'doorbell', 'smart lock', 'nest', 'ecobee', 'mesh'], defaultTask: 'Smart thermostat wiring & setup' },
  { slug: 'water-heater', keywords: ['hot water', 'water heater', 'boiler', 'tankless', 'pilot'], defaultTask: 'No hot water diagnostic' },
  { slug: 'waterproofing', keywords: ['roof', 'seepage', 'damp', 'waterproof', 'balcony', 'terrace'], defaultTask: 'Roof flashing leak repair' },
  { slug: 'handyman', keywords: ['tv', 'mount', 'mirror', 'assemble', 'ikea', 'curtain', 'handyman'], defaultTask: '65" TV concealed cable mount' },
  { slug: 'locksmith', keywords: ['lock', 'key', 'deadbolt', 'locked out', 'rekey'], defaultTask: 'Home lock rekeying (up to 4)' },
  { slug: 'window-glass', keywords: ['window', 'glass', 'sliding door', 'pane', 'screen', 'draft'], defaultTask: 'Patio sliding door roller fix' },
  { slug: 'lawn-garden', keywords: ['lawn', 'sprinkler', 'garden', 'patio', 'gutter', 'hedge'], defaultTask: 'Sprinkler valve & head repair' },
  { slug: 'air-quality', keywords: ['mold', 'duct', 'air quality', 'musty', 'exhaust fan'], defaultTask: 'Air duct & vent sanitization' },
];

function detectCategoryFallback(text: string): { slug: string; task: string } {
  const lower = text.toLowerCase();
  for (const entry of KEYWORD_MAP) {
    if (entry.keywords.some((kw) => lower.includes(kw))) {
      return { slug: entry.slug, task: entry.defaultTask };
    }
  }
  return { slug: 'handyman', task: 'General home inspection & repair' };
}

function detectUrgencyFallback(text: string): UrgencyLevel {
  const lower = text.toLowerCase();
  if (/(flood|burst|spark|smoke|gas|emergency|urgent|today|immediately|no power)/.test(lower)) {
    return 'Emergency';
  }
  if (/(soon|tomorrow|priority|asap|leaking|broken)/.test(lower)) {
    return 'Priority';
  }
  return 'Standard';
}

function detectAreaFallback(text: string, fallbackArea?: string): string {
  const lower = text.toLowerCase();
  const areas = ['Downtown', 'Midtown', 'Westside', 'North Hills', 'Harborview', 'Oakridge'];
  const found = areas.find((a) => lower.includes(a.toLowerCase()));
  return found || (fallbackArea && fallbackArea !== 'all' ? fallbackArea : 'Downtown');
}

export async function handleConciergeChat(input: ConciergeInput): Promise<ConciergeResponse> {
  const categories = db.getCategories();
  const combinedText = [
    ...(input.history || []).map((h) => h.text),
    input.message,
  ].join('\n');

  const ai = getGeminiClient();

  if (ai) {
    try {
      const categoryContext = categories
        .map((c) => `${c.slug} (${c.name}): $${c.priceRange[0]}-$${c.priceRange[1]}, tasks: ${c.popularTasks.join(', ')}`)
        .join('\n');

      const providerContext = db
        .getProviders()
        .slice(0, 24)
        .map((p) => `${p.id}: ${p.name} | ${p.categorySlug} | ${p.area} | ${p.rating}★ (${p.reviewCount}) | $${p.baseVisitFee} visit + $${p.hourlyRate}/hr`)
        .join('\n');

      const historyText = (input.history || [])
        .slice(-6)
        .map((t) => `${t.role === 'user' ? 'Homeowner' : 'Concierge'}: ${t.text}`)
        .join('\n');

      const prompt = `
Available Service Categories:
${categoryContext}

Sample Available Providers:
${providerContext}

Default Area Selected in UI: ${input.area || 'Downtown'}
Conversation History:
${historyText || '(New conversation)'}

Latest Homeowner Message:
"${input.message}"

Respond helpfully in JSON. Identify the best primary service category slug from the list above, extract urgency ("Standard" | "Priority" | "Emergency"), area (one of Downtown, Midtown, Westside, North Hills, Harborview, Oakridge), preferredDate (YYYY-MM-DD, default 2026-12-17), preferredTimeSlot (e.g. "08:00 AM - 10:00 AM" for off-peak savings or "10:30 AM - 12:30 PM"), a clear serviceTitle, and concise notes. Ask up to 2 short clarifying questions if details (like urgency or preferred window) are still missing, and always populate autoFillBooking when an actionable home issue is described.`;

      const interaction = await withTimeout(
        ai.interactions.create({
          model: GEMINI_TEXT_MODEL,
          input: prompt,
          system_instruction:
            'You are Homewell AI Dispatch Concierge, an expert home maintenance coordinator. Be concise, warm, practical, and safety-conscious. Never invent fake categories or provider IDs outside the provided list.',
          store: false,
          generation_config: { thinking_level: 'low' },
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                reply: { type: 'string' },
                followUpQuestions: {
                  type: 'array',
                  items: { type: 'string' },
                },
                readyToAutoFill: { type: 'boolean' },
                categorySlug: { type: 'string' },
                serviceTitle: { type: 'string' },
                urgency: { type: 'string' },
                area: { type: 'string' },
                preferredDate: { type: 'string' },
                preferredTimeSlot: { type: 'string' },
                notes: { type: 'string' },
              },
              required: ['reply', 'followUpQuestions', 'readyToAutoFill', 'categorySlug', 'serviceTitle', 'urgency'],
            },
          },
        }),
        8000
      );

      const parsed = JSON.parse(interaction.output_text || '{}');
      const cat = categories.find((c) => c.slug === parsed.categorySlug) || categories[0];
      const resolvedArea = detectAreaFallback(parsed.area || combinedText, input.area);
      const matched = recommendProviders({
        category: cat.slug,
        area: resolvedArea,
        sort: 'recommended',
      }).slice(0, 3);

      const topPro = matched[0];
      const urgency: UrgencyLevel =
        parsed.urgency === 'Emergency' || parsed.urgency === 'Priority' ? parsed.urgency : 'Standard';

      return {
        reply: parsed.reply || `I recommend booking a ${cat.name} specialist.`,
        followUpQuestions: Array.isArray(parsed.followUpQuestions)
          ? parsed.followUpQuestions.slice(0, 2)
          : [],
        autoFillBooking: parsed.readyToAutoFill !== false
          ? {
              categorySlug: cat.slug,
              categoryName: cat.name,
              serviceTitle: parsed.serviceTitle || cat.popularTasks[0],
              urgency,
              area: resolvedArea,
              preferredDate: parsed.preferredDate || '2026-12-17',
              preferredTimeSlot: parsed.preferredTimeSlot || '08:00 AM - 10:00 AM',
              notes: parsed.notes || input.message,
              recommendedProviderId: topPro?.id,
              recommendedProviderName: topPro?.name,
            }
          : null,
        matchedProviders: matched.map((p) => ({
          id: p.id,
          name: p.name,
          categoryName: p.categoryName,
          area: p.area,
          rating: p.rating,
          baseVisitFee: p.baseVisitFee,
          matchScore: p.matchScore,
        })),
        aiPowered: true,
      };
    } catch (err) {
      console.warn('[Concierge] Gemini call failed, using deterministic fallback:', err);
    }
  }

  // Graceful fallback when GEMINI_API_KEY is absent or call fails
  const detected = detectCategoryFallback(combinedText);
  const cat = categories.find((c) => c.slug === detected.slug) || categories[0];
  const area = detectAreaFallback(combinedText, input.area);
  const urgency = detectUrgencyFallback(combinedText);
  const matched = recommendProviders({ category: cat.slug, area, sort: 'recommended' }).slice(0, 3);
  const topPro = matched[0];

  const hasMultipleIssues =
    combinedText.toLowerCase().includes(' and ') &&
    (combinedText.toLowerCase().includes('ac') || combinedText.toLowerCase().includes('electrical'));

  const reply = hasMultipleIssues
    ? `I spotted multiple issues in your note. Let's dispatch a ${cat.name} specialist first for "${detected.task}" (${urgency} priority in ${area}), and you can add the secondary check in the booking notes. ${topPro ? `${topPro.name} (${topPro.matchScore}% match, ${topPro.rating}★) has an off-peak slot tomorrow morning.` : ''}`
    : `Based on what you described, this fits ${cat.name} — specifically "${detected.task}". ${topPro ? `I matched ${topPro.name} in ${topPro.area} (${topPro.matchScore}% match, $${topPro.baseVisitFee} visit fee).` : ''} You can auto-fill your booking below or pick a preferred window.`;

  return {
    reply,
    followUpQuestions: [
      'Would you prefer an off-peak 8:00 AM window to save 15% on labor?',
      'Is there any active water shutoff or breaker trip happening right now?',
    ],
    autoFillBooking: {
      categorySlug: cat.slug,
      categoryName: cat.name,
      serviceTitle: detected.task,
      urgency,
      area,
      preferredDate: '2026-12-17',
      preferredTimeSlot: '08:00 AM - 10:00 AM',
      notes: input.message.trim(),
      recommendedProviderId: topPro?.id,
      recommendedProviderName: topPro?.name,
    },
    matchedProviders: matched.map((p) => ({
      id: p.id,
      name: p.name,
      categoryName: p.categoryName,
      area: p.area,
      rating: p.rating,
      baseVisitFee: p.baseVisitFee,
      matchScore: p.matchScore,
    })),
    aiPowered: false,
  };
}
