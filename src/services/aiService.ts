const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY || '';
const SITE_URL = window.location.origin;
const SITE_NAME = 'Kabale University Transport System';

export interface AIResponse {
    text: string;
    places: { title: string, type: string }[];
}

export const getTravelAdvice = async (prompt: string): Promise<string> => {
    try {
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
                "HTTP-Referer": SITE_URL,
                "X-Title": SITE_NAME,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                "model": "google/gemini-2.0-flash-001", // High performance default model
                "messages": [
                    { "role": "user", "content": prompt }
                ],
            })
        });

        if (!response.ok) return "I'm having trouble connecting to my AI brain right now. Please try again later!";
        const data = await response.json();
        return data.choices[0]?.message?.content || "I'm having trouble connecting to my AI brain right now. Please try again later!";
    } catch (error) {
        return "I'm having trouble connecting to my AI brain right now. Please try again later!";
    }
};

export const generateTransportImage = async (prompt: string): Promise<string | null> => {
    try {
        // We use Pollinations.ai for high-quality, free conceptual image generation.
        // This is perfect for "super functioning" visualisations in this context.
        const encodedPrompt = encodeURIComponent(`high-quality conceptual design, university transport, ${prompt}, futuristic, highly detailed, 8k resolution, cinematic lighting`);
        const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024&nologo=true&seed=${Math.floor(Math.random() * 1000000)}`;

        // We fetch to "warm up" or verify the image generation, though the URL itself is usable.
        const response = await fetch(imageUrl);
        if (!response.ok) return null;

        return imageUrl;
    } catch (error) {
        return null;
    }
};

export const searchNearbyPlaces = async (query: string, lat?: number, lng?: number): Promise<AIResponse> => {
    try {
        const prompt = `Find nearby places for: ${query} near coordinates ${lat}, ${lng}. Return a helpful description.`;
        const text = await getTravelAdvice(prompt);

        // Using mock places as before for the demo
        const mockPlaces = [
            { title: "Kabale Regional Referral Hospital", type: "Medical" },
            { title: "Kabale Central Market", type: "Transport Hub" },
            { title: "Kabale University Main Gate", type: "Facility" },
            { title: "Skyline Hotel", type: "Point of Interest" }
        ];

        return {
            text,
            places: mockPlaces
        };
    } catch (error) {
        return { text: "I couldn't search for places right now.", places: [] };
    }
};

export const optimizeLogistics = async (data: Record<string, unknown>): Promise<string> => {
    const prompt = `
    As a University Transport Logistics AI, analyze the following system data and provide a concise, professional optimization report.
    Highlight:
    1. Route efficiency (which are overcrowded or under-utilized).
    2. Bus allocation suggestions (Hiace vs Coaster).
    3. Fuel efficiency warnings.
    4. One specific "Super-Action" to improve service.

    SYSTEM DATA:
    ${JSON.stringify(data, null, 2)}

    Format clearly with sections. Keep it professional and action-oriented.
    `;

    return await getTravelAdvice(prompt);
};
