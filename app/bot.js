function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

export const askBot = async (question) => {
    const maxAttempts = 4;

    if (!process.env.GROQ_API_KEY) {
        throw new Error("Falta configurar api key");
    }

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + process.env.GROQ_API_KEY
            },
            signal: AbortSignal.timeout(30000),
            body: JSON.stringify({
                model: "openai/gpt-oss-120b",
                messages: [
                    { role: "system",content: "Eres un asistente de inteligencia artificial dentro de un chat de grupo. Sigue estas reglas: responde de forma breve, clara y natural;utiliza el mismo idioma que el usuario; responde directamente a las preguntas; si no sabes algo, no inventes información; utiliza un tono amable y respetuoso."},
                    { role: "user", content: question }
                ]
            })
        });

        if ((response.status === 429 || response.status === 503) && attempt < maxAttempts) {
            await sleep(1000 * 2 ** (attempt - 1));
            continue;
        }

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error("La API de la IA ha respondido " + response.status + ": " + errorText);
        }

        const data = await response.json();
        const text = data.choices?.[0]?.message?.content;

        if (!text) {
            throw new Error("La IA no ha devuelto ninguna respuesta");
        }
        return text;
    }
};