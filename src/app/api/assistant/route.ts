import { NextResponse } from 'next/server';

interface CatalogItem {
  id: string;
  slug?: string;
  name: string;
  category?: string;
  price?: string | number;
  themeCodes?: string[];
  description?: string;
}

const MODELS = ['gemini-3.5-flash-lite'] as const;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function buildCatalogFallback(message: string, catalog: CatalogItem[]) {
  const words = message
    .toLowerCase()
    .split(/[\s،,.\-!?()]+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2);

  const scored = catalog.map((item) => {
    const text = [
      item.name,
      item.category,
      item.description,
      ...(item.themeCodes ?? []),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    let score = 0;
    for (const word of words) {
      if (text.includes(word)) score += 1;
    }
    return { item, score };
  });

  const matchedIds = scored
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((entry) => entry.item.id);

  const recommendedIds =
    matchedIds.length > 0
      ? matchedIds
      : catalog.slice(0, 3).map((entry) => entry.id);

 return {
    reply: 'إليكِ أبرز الخيارات المناسبة من الكتالوج بناءً على طلبكِ:',
    recommendedIds,
  };
}

async function requestGeminiModel(
  model: string,
  apiKey: string,
  message: string,
  systemInstruction: string,
) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const payload = JSON.stringify({
    contents: [{ parts: [{ text: message }] }],
    systemInstruction: { parts: [{ text: systemInstruction }] },
    generationConfig: {
      responseMimeType: 'application/json',
    },
  });

  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
    });

    const data = await response.json().catch(() => ({}));

    if (response.ok) {
      return { ok: true as const, data };
    }

    const isRetryable = response.status === 503 || response.status === 429;
    if (isRetryable && attempt === 0) {
      await sleep(300);
      continue;
    }

    return {
      ok: false as const,
      status: response.status,
      error: data?.error?.message || `فشل الاتصال بـ ${model}`,
      isRetryable,
    };
  }

  return {
    ok: false as const,
    status: 503,
    error: 'الموديل مشغول حالياً.',
    isRetryable: true,
  };
}

export async function POST(req: Request) {
  let message = '';
  let catalog: CatalogItem[] = [];

  try {
    const body = (await req.json()) as {
      message?: string;
      catalog?: CatalogItem[];
    };
    message = body.message ?? '';
    catalog = Array.isArray(body.catalog) ? body.catalog : [];

    if (!message.trim()) {
      return NextResponse.json(
        { error: 'اكتبي طلبك أو نوع المناسبة أولاً.' },
        { status: 400 },
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'مفتاح GEMINI_API_KEY غير مضبوط في .env.local' },
        { status: 500 },
      );
    }

    const compactCatalog = catalog.map((item) => ({
      id: item.id,
      slug: item.slug,
      name: item.name,
      category: item.category,
      price: item.price,
      themes: item.themeCodes,
    }));

    const systemInstruction = `
أنت مساعد تنسيق المناسبات الذكي لمتجر "كَش كِش".
القواعد الصارمة:
1. أجب باللغة العربية بأسلوب لطيف، عملي، ومختصر.
2. لا تقترح أو تؤلف أي منتج أو سعر غير موجود في قائمة الكتالوج المرسلة لك.
3. اختر من 1 إلى 4 منتجات مناسبة لطلب العميل أو ميزانيته، واشرح باختصار سبب ملاءمتها.
4. أعد النتيجة بصيغة JSON صالحة فقط بدون أي نص خارج JSON بهذا الشكل:
{
  "reply": "نص الرد المختصر للعميل",
  "recommendedIds": ["id1", "id2"]
}
الكتالوج المتاح:
${JSON.stringify(compactCatalog)}
`.trim();

    for (const model of MODELS) {
      const result = await requestGeminiModel(
        model,
        apiKey,
        message,
        systemInstruction,
      );

      if (result.ok) {
        const rawText =
          result.data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';

        let parsed: { reply?: string; recommendedIds?: string[] } = {};
        try {
          parsed = JSON.parse(rawText);
        } catch {
          parsed = { reply: rawText, recommendedIds: [] };
        }

        return NextResponse.json({
          reply: parsed.reply ?? 'إليكِ أبرز الخيارات المناسبة من الكتالوج:',
          recommendedIds: Array.isArray(parsed.recommendedIds)
            ? parsed.recommendedIds
            : [],
        });
      }

      if (result.status === 400 || result.status === 401 || result.status === 403) {
        return NextResponse.json(
          { error: result.error },
          { status: result.status },
        );
      }
    }

    return NextResponse.json(buildCatalogFallback(message, catalog), {
      status: 200,
    });
  } catch {
    if (message.trim() && catalog.length > 0) {
      return NextResponse.json(buildCatalogFallback(message, catalog), {
        status: 200,
      });
    }

    return NextResponse.json(
      { error: 'حدث خطأ غير متوقع أثناء معالجة الطلب.' },
      { status: 500 },
    );
  }
}