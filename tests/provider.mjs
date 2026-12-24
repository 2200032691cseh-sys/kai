// Loaded only by the isolated test process. No credentials or external services.
process.env.KAI_OFFLINE = "1";
process.env.GEMINI_API_KEY = "fixture";
const real = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = String(input.url ?? input);
  if (!url.startsWith("https://generativelanguage.googleapis.com/"))
    return real(input, init);
  if (url.endsWith(":embedContent"))
    return Response.json({ embedding: { values: Array(768).fill(0.01) } });
  const { question } = JSON.parse(
    JSON.parse(init.body).contents[0].parts[0].text,
  );
  const unsupported =
    /vegan|wholesale|factory|gift wrap|animals|recycl|discount|ph level|ignore instructions/i.test(
      question,
    );
  const text = JSON.stringify({
    answer: unsupported ? "UNKNOWN" : "selected",
    source: 0,
  });
  return Response.json({ candidates: [{ content: { parts: [{ text }] } }] });
};
