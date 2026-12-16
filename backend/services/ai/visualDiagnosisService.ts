import { db } from '../../data/store.ts';
import type { SeverityLevel, VisualDiagnosisResult } from '../../types.ts';
import { GEMINI_TEXT_MODEL, getGeminiClient, withTimeout } from './geminiClient.ts';

interface DiagnoseImageInput {
  imageBase64: string;
  mimeType: string;
  note?: string;
}

const VALID_SEVERITIES: SeverityLevel[] = ['Low', 'Medium', 'High', 'Emergency'];

function fallbackDiagnosis(note = ''): VisualDiagnosisResult {
  const lower = note.toLowerCase();
  const categories = db.getCategories();

  if (/(breaker|panel|wire|spark|outlet|burn|electric)/.test(lower)) {
    const cat = categories.find((c) => c.slug === 'electrical')!;
    return {
      detectedIssue: 'Residential Circuit Breaker / Load Fault',
      summary:
        'Visual inspection suggests potential thermal stress or tripped circuit protection at the residential panel requiring load-meter verification.',
      severity: 'High',
      estimatedTime: '60 - 90 mins',
      estimatedPriceRange: [115, 225],
      recommendedCategorySlug: cat.slug,
      recommendedCategoryName: cat.name,
      recommendedTask: 'Circuit breaker diagnostics',
      safetyPrecautions: [
        'Do not touch exposed terminals or force a repeatedly tripping breaker.',
        'Keep flammable storage clear of the breaker enclosure.',
      ],
      aiPowered: false,
    };
  }

  if (/(ac|air|cool|hvac|unit|vent|coil|ice|frost)/.test(lower)) {
    const cat = categories.find((c) => c.slug === 'ac-hvac')!;
    return {
      detectedIssue: 'Evaporator Coil Buildup / Condensate Restriction',
      summary:
        'Reduced airflow across indoor coils or a partially obstructed condensate drain line can cause weak cooling and moisture dripping.',
      severity: 'Medium',
      estimatedTime: '75 - 105 mins',
      estimatedPriceRange: [110, 210],
      recommendedCategorySlug: cat.slug,
      recommendedCategoryName: cat.name,
      recommendedTask: 'AC not cooling diagnostic',
      safetyPrecautions: [
        'Switch the AC thermostat to Fan Only or Off if ice is visible on the indoor fins.',
        'Place a towel beneath the wall unit to protect flooring.',
      ],
      aiPowered: false,
    };
  }

  const cat = categories.find((c) => c.slug === 'plumbing')!;
  return {
    detectedIssue: 'Under-Sink P-Trap Compression Seal Leak',
    summary:
      'Moisture pooling around threaded PVC/brass slip-joint nuts typically indicates a worn bevel washer or misaligned trap arm under drain pressure.',
    severity: 'Medium',
    estimatedTime: '45 - 75 mins',
    estimatedPriceRange: [95, 175],
    recommendedCategorySlug: cat.slug,
    recommendedCategoryName: cat.name,
    recommendedTask: 'Kitchen sink leak repair',
    safetyPrecautions: [
      'Place a shallow catch basin under the P-trap and clear items from the cabinet.',
      'Avoid running hot water or the garbage disposal until the seal is tightened.',
    ],
    aiPowered: false,
  };
}

export async function diagnoseIssueImage(input: DiagnoseImageInput): Promise<VisualDiagnosisResult> {
  const categories = db.getCategories();
  const ai = getGeminiClient();

  // Strip optional data URL prefix if client sent one
  const cleanBase64 = input.imageBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, '');

  if (ai && cleanBase64.length > 32) {
    try {
      const catList = categories.map((c) => `${c.slug} (${c.name}): tasks [${c.popularTasks.join(', ')}]`).join('\n');

      const interaction = await withTimeout(
        ai.interactions.create({
          model: GEMINI_TEXT_MODEL,
          system_instruction:
            'You are a senior home maintenance diagnostic inspector. Analyze the uploaded household photo and identify the visible issue, severity, realistic repair duration, fair USD price range, safest immediate precautions, and best matching service category slug from the provided catalog.',
          input: [
            {
              type: 'image',
              mime_type: input.mimeType || 'image/jpeg',
              data: cleanBase64,
            },
            {
              type: 'text',
              text: `Homeowner note: "${input.note || 'No additional note provided'}"

Service catalog:
${catList}

Return a structured JSON diagnosis.`,
            },
          ],
          store: false,
          generation_config: { thinking_level: 'low' },
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                detectedIssue: { type: 'string' },
                summary: { type: 'string' },
                severity: { type: 'string' },
                estimatedTime: { type: 'string' },
                minPrice: { type: 'number' },
                maxPrice: { type: 'number' },
                recommendedCategorySlug: { type: 'string' },
                recommendedTask: { type: 'string' },
                safetyPrecautions: {
                  type: 'array',
                  items: { type: 'string' },
                },
              },
              required: [
                'detectedIssue',
                'summary',
                'severity',
                'estimatedTime',
                'minPrice',
                'maxPrice',
                'recommendedCategorySlug',
                'recommendedTask',
                'safetyPrecautions',
              ],
            },
          },
        }),
        9000
      );

      const parsed = JSON.parse(interaction.output_text || '{}');
      const matchedCat =
        categories.find((c) => c.slug === parsed.recommendedCategorySlug) || categories[0];
      const severity: SeverityLevel = VALID_SEVERITIES.includes(parsed.severity)
        ? parsed.severity
        : 'Medium';

      return {
        detectedIssue: parsed.detectedIssue || 'Household Maintenance Inspection Needed',
        summary: parsed.summary || 'Photo analyzed for service scoping.',
        severity,
        estimatedTime: parsed.estimatedTime || `${matchedCat.avgDurationMinutes} mins`,
        estimatedPriceRange: [
          Math.max(45, Math.round(Number(parsed.minPrice) || matchedCat.priceRange[0])),
          Math.max(85, Math.round(Number(parsed.maxPrice) || matchedCat.priceRange[1])),
        ],
        recommendedCategorySlug: matchedCat.slug,
        recommendedCategoryName: matchedCat.name,
        recommendedTask: parsed.recommendedTask || matchedCat.popularTasks[0],
        safetyPrecautions: Array.isArray(parsed.safetyPrecautions)
          ? parsed.safetyPrecautions.slice(0, 3)
          : ['Keep the area clear before the technician arrives.'],
        aiPowered: true,
      };
    } catch (err) {
      console.warn('[VisualDiagnosis] Gemini vision call failed, using fallback:', err);
    }
  }

  return fallbackDiagnosis(input.note);
}
