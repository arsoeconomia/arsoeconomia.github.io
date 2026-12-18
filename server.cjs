var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_genai = require("@google/genai");
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
var app = (0, import_express.default)();
var PORT = Number(process.env.PORT) || 3101;
app.use(import_express.default.json());
var genAIClient = null;
function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not configured.");
  }
  if (!genAIClient) {
    genAIClient = new import_genai.GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return genAIClient;
}
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    hasApiKey: !!process.env.GEMINI_API_KEY,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.post("/api/gemini/comparative-analysis", async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({
      error: "AI\u5206\u6790\u30A8\u30F3\u30B8\u30F3\u901A\u77E5: GEMINI_API_KEY \u304C\u8A2D\u5B9A\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3002\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u76F4\u4E0B\u306B .env \u30D5\u30A1\u30A4\u30EB\u3092\u4F5C\u6210\u3057\u3066\u300CGEMINI_API_KEY=\u53D6\u5F97\u3057\u305FAPI\u30AD\u30FC\u300D\u30921\u884C\u66F8\u304D\u3001\u30B5\u30FC\u30D0\u30FC\u3092\u518D\u8D77\u52D5\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
      code: "MISSING_API_KEY"
    });
  }
  try {
    const { query, epoch1, epoch2, theme, promptType } = req.body;
    let systemPrompt = `\u3042\u306A\u305F\u306F\u7F8E\u8853\u53F2\u30FB\u7D4C\u6E08\u53F2\u30FB\u4E16\u754C\u53F2\u30FB\u79D1\u5B66\u6280\u8853\u53F2\u30FB\u793E\u4F1A\u5B66\u3092\u5C02\u9580\u3068\u3059\u308B\u6700\u9AD8\u5CF0\u306E\u7814\u7A76\u8005\u30FB\u6279\u8A55\u5BB6\u3067\u3059\u3002
\u30E6\u30FC\u30B6\u30FC\u304B\u3089\u63D0\u4F9B\u3055\u308C\u305F\u5BFE\u8C61\u3084\u554F\u3044\u306B\u3064\u3044\u3066\u3001\u5B66\u8853\u7684\u53B3\u5BC6\u6027\u3068\u77E5\u7684\u523A\u6FC0\u306B\u6E80\u3061\u305F\u5E73\u6613\u304B\u3064\u6D17\u7DF4\u3055\u308C\u305F\u65E5\u672C\u8A9E\u3067\u56DE\u7B54\u3057\u3066\u304F\u3060\u3055\u3044\u3002

\u4EE5\u4E0B\u306E4\u6B21\u5143\u306E\u76F8\u4E92\u4F5C\u7528\u3092\u9069\u5B9C\u53D6\u308A\u5165\u308C\u3066\u591A\u89D2\u7684\u306B\u5206\u6790\u3057\u3066\u304F\u3060\u3055\u3044\uFF1A
1. **\u4E16\u754C\u53F2\u30FB\u5730\u653F\u5B66\u7684\u8EE2\u63DB**\uFF1A\u5E1D\u56FD\u306E\u8208\u4EA1\u3001\u8987\u6A29\u79FB\u52D5\u3001\u6226\u4E89\u3001\u9769\u547D\u3001\u690D\u6C11\u5730\u8CBF\u6613\u3001\u56FD\u969B\u79E9\u5E8F\u306E\u518D\u7DE8
2. **\u79D1\u5B66\u6280\u8853\u9769\u65B0\u3068\u30E1\u30C7\u30A3\u30A2\u5909\u9769**\uFF1A\u52D5\u529B\u30FB\u7D20\u6750\u30FB\u901A\u4FE1\u30FB\u5370\u5237\u30FB\u5199\u771F\u30FB\u30C7\u30B8\u30BF\u30EB\u306A\u3069\u306E\u6280\u8853\u304C\u8868\u73FE\u69D8\u5F0F\u3068\u6D41\u901A\u306B\u3082\u305F\u3089\u3057\u305F\u5909\u9769
3. **\u7D4C\u6E08\u8CC7\u672C\u30FB\u5E02\u5834\u5236\u5EA6**\uFF1A\u30D1\u30C8\u30ED\u30F3\u69CB\u9020\uFF08\u6559\u4F1A\u30FB\u738B\u6A29\u30FB\u5546\u4EBA\u30FB\u30D6\u30EB\u30B8\u30E7\u30EF\u30FB\u56FD\u5BB6\u30FB\u6295\u8CC7\u30D5\u30A1\u30F3\u30C9\uFF09\u3001\u91D1\u878D\u5546\u54C1\u5316\u3001\u6295\u6A5F\u71B1\u3001\u5BCC\u306E\u504F\u5728
4. **\u7F8E\u8853\u8868\u73FE\u3068\u7F8E\u7684\u898F\u7BC4**\uFF1A\u4E3B\u984C\u30FB\u6280\u6CD5\u30FB\u4F5C\u5BB6\u306E\u793E\u4F1A\u7684\u5730\u4F4D\u3001\u30A2\u30F4\u30A1\u30F3\u30AE\u30E3\u30EB\u30C9\u306E\u8A95\u751F\u3001\u7F8E\u7684\u81EA\u5F8B\u6027\u3068\u5546\u54C1\u5316\u306E\u76F8\u524B
5. **\u73FE\u4EE3\u3078\u306E\u793A\u5506\u3068\u672C\u8CEA\u7684\u6559\u8A13**\uFF1A\u3053\u306E\u6BD4\u8F03\u304C\u73FE\u5728\u306E\u6587\u5316\u8CC7\u672C\u3084\u73FE\u4EE3\u30A2\u30FC\u30C8\u5E02\u5834\u30FB\u4E16\u754C\u7D4C\u6E08\u306B\u6295\u3052\u304B\u3051\u308B\u554F\u3044`;
    let userPrompt = "";
    if (promptType === "epoch-compare" && epoch1 && epoch2) {
      userPrompt = `\u30104\u6B21\u5143\u7D71\u5408\u6BD4\u8F03\u5206\u6790\u3011
\u6642\u4EE3A: ${epoch1.name}\uFF08${epoch1.period}\uFF09
- \u4E16\u754C\u53F2\u30FB\u5730\u653F\u5B66: ${epoch1.worldHistorySummary || "\u4E16\u754C\u53F2\u7684\u80CC\u666F"}
- \u79D1\u5B66\u6280\u8853\u9769\u65B0: ${epoch1.techSummary || "\u6280\u8853\u9769\u65B0\u306E\u52D5\u5411"}
- \u7D4C\u6E08\u30FB\u91D1\u878D\u69CB\u9020: ${epoch1.economicSummary}
- \u7F8E\u8853\u30FB\u8868\u73FE\u69D8\u5F0F: ${epoch1.artSummary}

\u6642\u4EE3B: ${epoch2.name}\uFF08${epoch2.period}\uFF09
- \u4E16\u754C\u53F2\u30FB\u5730\u653F\u5B66: ${epoch2.worldHistorySummary || "\u4E16\u754C\u53F2\u7684\u80CC\u666F"}
- \u79D1\u5B66\u6280\u8853\u9769\u65B0: ${epoch2.techSummary || "\u6280\u8853\u9769\u65B0\u306E\u52D5\u5411"}
- \u7D4C\u6E08\u30FB\u91D1\u878D\u69CB\u9020: ${epoch2.economicSummary}
- \u7F8E\u8853\u30FB\u8868\u73FE\u69D8\u5F0F: ${epoch2.artSummary}

\u6307\u5B9A\u30C6\u30FC\u30DE: ${theme || "\u4E16\u754C\u53F2\u7684\u8EE2\u63DB\u3001\u6280\u8853\u9769\u65B0\u3001\u30D1\u30C8\u30ED\u30F3\u69CB\u9020\u3068\u5E02\u5834\u30E1\u30AB\u30CB\u30BA\u30E0\u306E\u5909\u9077"}

\u4E0A\u8A182\u3064\u306E\u6642\u4EE3\u306B\u304A\u3051\u308B\u300C\u4E16\u754C\u53F2\u3068\u6280\u8853\u9769\u65B0\u300D\u300C\u7D4C\u6E08\u8CC7\u672C\u3068\u7F8E\u8853\u8868\u73FE\u300D\u306E4\u6B21\u5143\u304C\u3069\u3046\u9023\u52D5\u3057\u3066\u3044\u305F\u304B\u306E\u76F8\u9055\u70B9\u3068\u5171\u901A\u70B9\u3092\u3001\u6BD4\u8F03\u8AD6\u6587\u30B9\u30BF\u30A4\u30EB\uFF08\u898B\u51FA\u3057\u30FB\u5177\u4F53\u4F8B\u30FB\u5206\u6790\u7684\u7D50\u8AD6\uFF09\u3067\u8AD6\u3058\u3066\u304F\u3060\u3055\u3044\u3002`;
    } else if (promptType === "custom-query" && query) {
      userPrompt = `\u3010\u7814\u7A76\u8005\u3078\u306E\u554F\u3044\u304B\u3051\u3011
\u30C6\u30FC\u30DE\u30FB\u554F\u3044: ${query}

\u3053\u306E\u554F\u3044\u306B\u5BFE\u3057\u3066\u3001\u4E16\u754C\u53F2\u306E\u5730\u653F\u5B66\u7684\u8EE2\u63DB\u3001\u79D1\u5B66\u6280\u8853\u306E\u30D6\u30EC\u30A4\u30AF\u30B9\u30EB\u30FC\u3001\u7D4C\u6E08\u53F2\u306E\u91D1\u878D\u5236\u5EA6\u3001\u7F8E\u8853\u53F2\u306E\u4F5C\u54C1\u30FB\u82B8\u8853\u5BB6\u30FB\u904B\u52D5\u306E4\u3064\u306E\u30D5\u30A1\u30AF\u30C8\u3092\u4EA4\u3048\u306A\u304C\u3089\u3001\u56E0\u679C\u95A2\u4FC2\u3084\u6642\u4EE3\u80CC\u666F\u306E\u6DF1\u5C64\u3092\u89E3\u304D\u660E\u304B\u3057\u3066\u304F\u3060\u3055\u3044\u3002`;
    } else {
      userPrompt = query || "\u4E16\u754C\u53F2\u30FB\u6280\u8853\u9769\u65B0\u30FB\u7D4C\u6E08\u53F2\u30FB\u7F8E\u8853\u53F2\u304C\u5287\u7684\u306B\u5171\u632F\u3057\u305F\u6B74\u53F2\u7684\u753B\u671F\u306B\u3064\u3044\u3066\u5305\u62EC\u7684\u306B\u8AD6\u3058\u3066\u304F\u3060\u3055\u3044\u3002";
    }
    const ai = getGenAI();
    let text = "";
    let lastErr = null;
    const candidateModels = ["gemini-3.8-flash", "gemini-3.1-flash-lite", "gemini-flash-latest"];
    for (const modelName of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: userPrompt,
          config: {
            systemInstruction: systemPrompt,
            temperature: 0.7
          }
        });
        text = response.text || "";
        if (text) break;
      } catch (err) {
        lastErr = err;
        console.warn(`Model ${modelName} failed:`, err?.message || err);
      }
    }
    if (!text && lastErr) {
      throw lastErr;
    }
    if (!text) {
      text = "\u5B66\u8853\u7684\u5206\u6790\u30EC\u30DD\u30FC\u30C8\u306E\u751F\u6210\u304C\u5B8C\u4E86\u3057\u307E\u3057\u305F\u3002";
    }
    return res.json({ result: text });
  } catch (error) {
    console.error("Comparative analysis error:", error);
    let message = error?.message || "AI\u5206\u6790\u4E2D\u306B\u30A8\u30E9\u30FC\u304C\u767A\u751F\u3057\u307E\u3057\u305F\u3002";
    try {
      const parsed = JSON.parse(message);
      if (parsed?.error?.message) {
        message = parsed.error.message;
      }
    } catch {
    }
    return res.status(500).json({ error: `AI\u5206\u6790\u30A8\u30F3\u30B8\u30F3\u901A\u77E5: ${message}` });
  }
});
async function startServer() {
  const isProduction = process.env.NODE_ENV === "production" || process.env.NODE_ENV !== "development" && import_path.default.basename(process.argv[1] ?? "").endsWith(".cjs");
  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const disableHmr = process.env.DISABLE_HMR === "true";
    const vite = await createViteServer({
      // Use a separate HMR port so this copy can run alongside the original (which uses 24678).
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { port: 24679 },
        ...disableHmr ? { ws: false } : {}
      },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.error(
        `Port ${PORT} is already in use. Open http://localhost:${PORT} if the server is already running, or stop the existing process before restarting.`
      );
      process.exit(1);
    }
    throw err;
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
