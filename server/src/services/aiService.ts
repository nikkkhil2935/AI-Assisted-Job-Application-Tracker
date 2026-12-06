import Groq from 'groq-sdk';

let groq: Groq | undefined;

export interface ParsedJobDescription {
  companyName: string;
  role: string;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  seniority: string;
  location: string;
  salaryRange: string;
  resumeSuggestions: string[];
}

const PARSE_SYSTEM_PROMPT = `You are an expert recruiter. Extract structured data from job descriptions.
Return ONLY valid JSON matching this exact schema — no markdown, no extra text:
{
  "companyName": string,
  "role": string,
  "requiredSkills": string[],
  "niceToHaveSkills": string[],
  "seniority": string,
  "location": string,
  "salaryRange": string,
  "resumeSuggestions": string[]  // 3-5 specific resume bullet points tailored to this role
}
Use an empty string for salaryRange when the JD does not mention compensation. Preserve useful salary text such as "$120k-$150k", "₹12 LPA - ₹18 LPA", "Up to €90,000", "DOE", or "competitive".
Resume bullet points must:
- Start with a strong action verb (Built, Designed, Reduced, Implemented, Led...)
- Reference specific technologies or skills from the JD
- Use placeholders for measurable outcomes; never invent candidate achievements
- Be specific to THIS role, not generic advice`;

export const parseJobDescription = async (
  jobDescription: string
): Promise<ParsedJobDescription> => {
  if (!jobDescription?.trim()) {
    throw new Error('Job description cannot be empty');
  }

  groq ??= new Groq({ apiKey: process.env.GROQ_API_KEY, timeout: 20000, maxRetries: 0 });
  const response = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: PARSE_SYSTEM_PROMPT },
      {
        role: 'user',
        content: `Parse this job description:\n\n${jobDescription.slice(0, 8000)}`,
      },
    ],
    temperature: 0.3,
    max_tokens: 1500,
  });

  const rawContent = response.choices[0]?.message?.content;
  if (!rawContent) throw new Error('Groq returned an empty response');

  return normalizeAiResponse(JSON.parse(rawContent));
};

export const normalizeAiResponse = (value: unknown): ParsedJobDescription => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid AI response');
  const data = value as Record<string, unknown>;
  const string = (key: string): string => typeof data[key] === 'string' ? (data[key] as string).trim().slice(0, 2048) : '';
  const list = (key: string, max = 100): string[] => Array.isArray(data[key])
    ? (data[key] as unknown[]).filter((v): v is string => typeof v === 'string').map(v => v.trim().slice(0, 2048)).filter(Boolean).slice(0, max)
    : [];
  return {
    companyName: string('companyName'), role: string('role'), seniority: string('seniority'),
    location: string('location'), salaryRange: string('salaryRange'),
    requiredSkills: list('requiredSkills'), niceToHaveSkills: list('niceToHaveSkills'),
    resumeSuggestions: list('resumeSuggestions', 5),
  };
};
