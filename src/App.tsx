import { useState, useRef, useCallback, useEffect } from "react";

// ── Types ──────────────────────────────────────────────────────────────────

type Step = "welcome" | "apikey" | "scan" | "cravings" | "generating" | "plan";

interface Ingredient {
  name: string;
  emoji: string;
  category: "protein" | "vegetable" | "starch" | "dairy" | "other";
}

interface DayMeal {
  day: string;
  mealName: string;
  emoji: string;
  protein: string;
  vegetable: string;
  starch: string;
  description: string;
  usedIngredients?: string[];
  needToBuy?: string[];
}

interface MealPlan {
  days: DayMeal[];
}

// ── Constants ──────────────────────────────────────────────────────────────

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const DAY_COLORS = [
  "from-pink-400 to-rose-500",
  "from-orange-400 to-amber-500",
  "from-yellow-400 to-lime-500",
  "from-green-400 to-teal-500",
  "from-cyan-400 to-blue-500",
  "from-violet-400 to-purple-500",
  "from-fuchsia-400 to-pink-500",
];

const DAY_BG = [
  "bg-pink-50 border-pink-200",
  "bg-orange-50 border-orange-200",
  "bg-yellow-50 border-yellow-200",
  "bg-green-50 border-green-200",
  "bg-cyan-50 border-cyan-200",
  "bg-violet-50 border-violet-200",
  "bg-fuchsia-50 border-fuchsia-200",
];

const CRAVING_OPTIONS = [
  { label: "Something Cheesy", emoji: "🧀", value: "cheesy comfort food with melted cheese" },
  { label: "Pasta Night", emoji: "🍝", value: "pasta or noodle dish" },
  { label: "Taco Vibes", emoji: "🌮", value: "Mexican-inspired tacos or burritos" },
  { label: "Grill Master", emoji: "🔥", value: "grilled meats and veggies" },
  { label: "Comfort Food", emoji: "🥣", value: "warm hearty comfort food" },
  { label: "Something Light", emoji: "🥗", value: "light fresh salad or bowl" },
  { label: "Asian Flavors", emoji: "🍜", value: "Asian-inspired stir fry or noodles" },
  { label: "Pizza Party", emoji: "🍕", value: "pizza with fun toppings" },
  { label: "Burger Night", emoji: "🍔", value: "juicy burgers or sliders" },
  { label: "Soup Season", emoji: "🍲", value: "warm cozy soup or stew" },
  { label: "Breakfast for Dinner", emoji: "🍳", value: "breakfast-style dinner like eggs or pancakes" },
  { label: "Fish Fridays", emoji: "🐟", value: "fish or seafood dish" },
];

const FAMILY_FAVORITES = [
  { label: "Tacos", emoji: "🌮", value: "tacos with seasoned meat, toppings, and tortillas" },
  { label: "Breakfast Dinner", emoji: "🍳", value: "breakfast for dinner — eggs, bacon or sausage, and toast or pancakes" },
  { label: "Spaghetti & Meatballs", emoji: "🍝", value: "spaghetti and meatballs with marinara sauce" },
  { label: "Pizza", emoji: "🍕", value: "homemade or store pizza with fun toppings" },
  { label: "Korean Beef Bowls", emoji: "🥩", value: "Korean-style ground beef bowls with rice and veggies" },
  { label: "Sitka Salmon", emoji: "🐟", value: "Sitka salmon fillet — baked or pan-seared with veggies and a starch side" },
];

const CATEGORY_COLORS: Record<string, string> = {
  protein: "bg-red-100 text-red-700 border-red-200",
  vegetable: "bg-green-100 text-green-700 border-green-200",
  starch: "bg-yellow-100 text-yellow-700 border-yellow-200",
  dairy: "bg-blue-100 text-blue-700 border-blue-200",
  other: "bg-gray-100 text-gray-700 border-gray-200",
};

// ── Confetti ───────────────────────────────────────────────────────────────

function Confetti() {
  const colors = ["#ff6b6b", "#ffd93d", "#6bcb77", "#4d96ff", "#ff922b", "#cc5de8", "#f06595"];
  const pieces = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    color: colors[Math.floor(Math.random() * colors.length)],
    duration: 2 + Math.random() * 2,
    delay: Math.random() * 1.5,
    size: 8 + Math.random() * 8,
    rotate: Math.random() > 0.5,
  }));

  return (
    <>
      {pieces.map((p) => (
        <div
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            backgroundColor: p.color,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            width: p.size,
            height: p.size,
            borderRadius: p.rotate ? "50%" : "2px",
          }}
        />
      ))}
    </>
  );
}

// ── Progress Bar ───────────────────────────────────────────────────────────

const STEPS: { key: Step; label: string; emoji: string }[] = [
  { key: "scan", label: "Scan", emoji: "📸" },
  { key: "cravings", label: "Cravings", emoji: "😋" },
  { key: "generating", label: "Magic!", emoji: "✨" },
  { key: "plan", label: "Plan", emoji: "📅" },
];

function ProgressBar({ current }: { current: Step }) {
  const idx = STEPS.findIndex((s) => s.key === current);
  if (idx < 0) return null;

  return (
    <div className="flex items-center justify-center gap-1 sm:gap-2 mb-6">
      {STEPS.map((s, i) => (
        <div key={s.key} className="flex items-center">
          <div
            className={`progress-step flex flex-col items-center ${
              i <= idx ? "opacity-100" : "opacity-40"
            }`}
          >
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold border-3 ${
                i < idx
                  ? "bg-green-400 border-green-600 text-white"
                  : i === idx
                  ? "bg-yellow-300 border-yellow-500 text-yellow-900 animate-pulse-glow"
                  : "bg-white border-gray-300 text-gray-400"
              }`}
            >
              {i < idx ? "✓" : s.emoji}
            </div>
            <span className="text-xs mt-1 font-semibold text-gray-600 hidden sm:block">
              {s.label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div
              className={`w-8 sm:w-12 h-1 mx-1 rounded-full transition-all duration-500 ${
                i < idx ? "bg-green-400" : "bg-gray-200"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

// ── API Key Screen ─────────────────────────────────────────────────────────

function ApiKeyScreen({ onSave }: { onSave: (key: string) => void }) {
  const [key, setKey] = useState("");
  const [show, setShow] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-100 to-yellow-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center">
        <div className="text-6xl mb-4 animate-float">🔑</div>
        <h2 className="text-2xl font-black text-purple-700 mb-2">One Quick Setup!</h2>
        <p className="text-gray-600 mb-6 text-sm leading-relaxed">
          To use the magic meal planner, we need a Claude API key. Ask a grown-up to help with this part!
        </p>
        <div className="relative mb-4">
          <input
            type={show ? "text" : "password"}
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="Paste your API key here..."
            className="w-full border-2 border-purple-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500 pr-12"
          />
          <button
            onClick={() => setShow(!show)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {show ? "🙈" : "👁️"}
          </button>
        </div>
        <button
          onClick={() => key.trim() && onSave(key.trim())}
          disabled={!key.trim()}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-black text-lg py-3 rounded-xl disabled:opacity-40 hover:from-purple-600 hover:to-pink-600 transition-all transform hover:scale-105"
        >
          Let's Go! 🚀
        </button>
        <p className="text-xs text-gray-400 mt-4">
          Your key is stored only in this browser and never sent anywhere except the Claude API.
        </p>
      </div>
    </div>
  );
}

// ── Welcome Screen ─────────────────────────────────────────────────────────

function WelcomeScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-300 via-orange-300 to-pink-400 flex items-center justify-center p-4">
      <div className="text-center max-w-lg">
        <div className="text-8xl mb-4 animate-bounce">📅</div>
        <h1 className="text-3xl sm:text-5xl font-black text-white drop-shadow-lg mb-2 whitespace-nowrap text-center">
          Peek-at-the-Week Creator!
        </h1>
        <p className="text-white text-xl font-bold mb-2 drop-shadow">
          Your family's magical meal planner 🪄
        </p>
        <p className="text-yellow-100 text-base mb-8 leading-relaxed">
          Snap a pic of your fridge, tell us what you're craving, and we'll cook up an awesome meal plan just for your family!
        </p>
        <button
          onClick={onStart}
          className="bg-white text-orange-500 font-black text-2xl px-10 py-5 rounded-full shadow-2xl hover:shadow-orange-300/50 transform hover:scale-110 transition-all duration-200 animate-pulse-glow"
        >
          Brockdorf Girls, Start Planning! 🎉
        </button>
        <div className="flex justify-center gap-4 mt-8 text-4xl animate-float">
          <span>🥦</span><span>🍗</span><span>🥕</span><span>🍚</span><span>🥩</span><span>🫑</span>
        </div>
      </div>
    </div>
  );
}

// ── Scan Screen ────────────────────────────────────────────────────────────

function ScanScreen({
  apiKey,
  onDone,
}: {
  apiKey: string;
  onDone: (ingredients: Ingredient[], imageB64: string | null) => void;
}) {
  const [status, setStatus] = useState<"idle" | "scanning" | "done" | "error">("idle");
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [pantryStatus, setPantryStatus] = useState<"prompt" | "scanning" | "done" | "skipped">("prompt");
  const [pantryCount, setPantryCount] = useState(0);
  const pantryFileRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const analyzeImage = async (base64: string, mediaType: string) => {
    setStatus("scanning");
    setErrorMsg("");
    try {
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1024,
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "image",
                  source: { type: "base64", media_type: mediaType, data: base64 },
                },
                {
                  type: "text",
                  text: `Look at this photo of a refrigerator or pantry. List all the food ingredients and items you can see. Return ONLY a valid JSON array (no markdown, no extra text) of objects with this shape: [{"name":"string","emoji":"string","category":"protein|vegetable|starch|dairy|other"}]. Be thorough but only include actual food items. Pick a fitting single emoji for each.`,
                },
              ],
            },
          ],
        }),
      });

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error((err as { error?: { message?: string } }).error?.message || `API error ${resp.status}`);
      }

      const data = await resp.json() as { content: { type: string; text: string }[] };
      const text = data.content.find((c) => c.type === "text")?.text ?? "[]";
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      const parsed: Ingredient[] = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
      setIngredients(parsed);
      setChecked(new Set(parsed.map((_, i) => i)));
      setStatus("done");
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "Something went wrong. Try again!");
      setStatus("error");
    }
  };

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setImagePreview(dataUrl);
      const [header, base64] = dataUrl.split(",");
      const mediaType = header.match(/data:([^;]+)/)?.[1] ?? "image/jpeg";
      analyzeImage(base64, mediaType);
    };
    reader.readAsDataURL(file);
  };

  const handleSkip = () => onDone([], null);

  const handlePantryFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;
      const [header, base64] = dataUrl.split(",");
      const mediaType = header.match(/data:([^;]+)/)?.[1] ?? "image/jpeg";
      setPantryStatus("scanning");
      try {
        const resp = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "x-api-key": apiKey,
            "anthropic-version": "2023-06-01",
            "content-type": "application/json",
            "anthropic-dangerous-direct-browser-access": "true",
          },
          body: JSON.stringify({
            model: "claude-sonnet-4-6",
            max_tokens: 1024,
            messages: [{
              role: "user",
              content: [
                { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } },
                { type: "text", text: `Look at this photo of a pantry or drawer. List all the food ingredients and items you can see. Return ONLY a valid JSON array (no markdown): [{"name":"string","emoji":"string","category":"protein|vegetable|starch|dairy|other"}].` },
              ],
            }],
          }),
        });
        const data = await resp.json() as { content: { type: string; text: string }[] };
        const text = data.content.find(c => c.type === "text")?.text ?? "[]";
        const match = text.match(/\[[\s\S]*\]/);
        const parsed: Ingredient[] = match ? JSON.parse(match[0]) : [];
        const existingNames = new Set(ingredients.map(i => i.name.toLowerCase()));
        const newOnes = parsed.filter(i => !existingNames.has(i.name.toLowerCase()));
        setIngredients(prev => {
          const merged = [...prev, ...newOnes];
          setChecked(new Set(merged.map((_, idx) => idx)));
          return merged;
        });
        setPantryCount(newOnes.length);
        setPantryStatus("done");
      } catch {
        setPantryStatus("skipped");
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-100 via-blue-100 to-purple-100 flex flex-col items-center justify-center p-4">
      <ProgressBar current="scan" />

      <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 max-w-lg w-full text-center">
        {status === "idle" && (
          <>
            <div className="text-6xl mb-3 animate-float">📸</div>
            <h2 className="text-3xl font-black text-blue-700 mb-2">Scan Your Fridge!</h2>
            <p className="text-gray-600 mb-6 leading-relaxed">
              Take a photo of your refrigerator or pantry so we know what ingredients you have. The more we can see, the better your meal plan!
            </p>
            <div className="space-y-3">
              <button
                onClick={() => {
                  if (fileRef.current) {
                    fileRef.current.setAttribute("capture", "environment");
                    fileRef.current.click();
                  }
                }}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-black text-xl py-4 rounded-2xl hover:from-cyan-600 hover:to-blue-700 transition-all transform hover:scale-105 shadow-lg"
              >
                📷 Take a Photo
              </button>
              <button
                onClick={() => {
                  if (fileRef.current) {
                    fileRef.current.removeAttribute("capture");
                    fileRef.current.click();
                  }
                }}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-black text-xl py-4 rounded-2xl hover:from-purple-600 hover:to-pink-600 transition-all transform hover:scale-105 shadow-lg"
              >
                🖼️ Upload a Photo
              </button>
              <button
                onClick={handleSkip}
                className="w-full text-gray-400 font-semibold text-sm py-2 hover:text-gray-600 underline"
              >
                Skip this step →
              </button>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
          </>
        )}

        {status === "scanning" && (
          <>
            {imagePreview && (
              <img src={imagePreview} alt="Your fridge" className="rounded-2xl mb-4 max-h-48 mx-auto object-cover w-full" />
            )}
            <div className="text-5xl mb-4 animate-spin-slow">🔍</div>
            <h2 className="text-2xl font-black text-blue-700 mb-2">Scanning your ingredients...</h2>
            <p className="text-gray-500 text-sm">AI magic is working! This takes a few seconds ✨</p>
            <div className="flex justify-center gap-2 mt-4">
              {["🥦", "🥕", "🍗", "🧀", "🥚"].map((e, i) => (
                <span
                  key={i}
                  className="text-2xl animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                >
                  {e}
                </span>
              ))}
            </div>
          </>
        )}

        {status === "error" && (
          <>
            <div className="text-5xl mb-3">😬</div>
            <h2 className="text-2xl font-black text-red-600 mb-2">Oops!</h2>
            <p className="text-gray-600 mb-2 text-sm">{errorMsg}</p>
            <div className="space-y-3 mt-4">
              <button
                onClick={() => { setStatus("idle"); setImagePreview(null); }}
                className="w-full bg-blue-500 text-white font-black text-lg py-3 rounded-2xl hover:bg-blue-600 transition-all"
              >
                Try Again 🔄
              </button>
              <button
                onClick={handleSkip}
                className="w-full text-gray-400 font-semibold text-sm py-2 hover:text-gray-600 underline"
              >
                Skip and continue →
              </button>
            </div>
          </>
        )}

        {status === "done" && (
          <>
            {imagePreview && (
              <img src={imagePreview} alt="Your fridge" className="rounded-2xl mb-3 max-h-36 mx-auto object-cover w-full" />
            )}
            <div className="text-3xl mb-1">🎉</div>
            <h2 className="text-2xl font-black text-green-600 mb-0.5">Great scan!</h2>
            <p className="text-gray-500 text-sm mb-3">
              Check off the ingredients you want to use:
            </p>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">
                {checked.size} of {ingredients.length} selected
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setChecked(new Set(ingredients.map((_, i) => i)))}
                  className="text-xs text-green-600 font-bold hover:underline"
                >
                  All
                </button>
                <button
                  onClick={() => setChecked(new Set())}
                  className="text-xs text-gray-400 font-bold hover:underline"
                >
                  None
                </button>
              </div>
            </div>
            <div className="space-y-2 mb-4 max-h-52 overflow-y-auto pr-1">
              {ingredients.map((ing, i) => (
                <button
                  key={i}
                  onClick={() => setChecked(prev => {
                    const next = new Set(prev);
                    next.has(i) ? next.delete(i) : next.add(i);
                    return next;
                  })}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border-2 text-left transition-all duration-150 ${
                    checked.has(i)
                      ? `${CATEGORY_COLORS[ing.category]} border-current`
                      : "bg-gray-50 border-gray-200 opacity-45"
                  }`}
                >
                  <span className="text-xl flex-shrink-0">{checked.has(i) ? "✅" : "⬜"}</span>
                  <span className="text-lg flex-shrink-0">{ing.emoji}</span>
                  <span className="font-semibold text-sm flex-1">{ing.name}</span>
                  <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded-full ${CATEGORY_COLORS[ing.category]}`}>
                    {ing.category}
                  </span>
                </button>
              ))}
            </div>
            {pantryStatus === "prompt" && (
              <div className="mb-4 rounded-2xl border-2 border-dashed border-purple-200 bg-purple-50 p-4 text-center">
                <p className="text-sm font-black text-purple-700 mb-3">🗄️ Want to scan your pantry too?</p>
                <div className="flex gap-2 mb-2">
                  <button
                    onClick={() => {
                      if (pantryFileRef.current) {
                        pantryFileRef.current.setAttribute("capture", "environment");
                        pantryFileRef.current.click();
                      }
                    }}
                    className="flex-1 bg-purple-500 text-white font-bold py-2 rounded-xl text-sm hover:bg-purple-600 transition-all"
                  >
                    📷 Take Photo
                  </button>
                  <button
                    onClick={() => {
                      if (pantryFileRef.current) {
                        pantryFileRef.current.removeAttribute("capture");
                        pantryFileRef.current.click();
                      }
                    }}
                    className="flex-1 bg-purple-100 text-purple-700 font-bold py-2 rounded-xl text-sm hover:bg-purple-200 transition-all"
                  >
                    🖼️ Upload Photo
                  </button>
                </div>
                <button
                  onClick={() => setPantryStatus("skipped")}
                  className="w-full text-gray-400 font-semibold text-xs py-1 hover:text-gray-600 underline"
                >
                  No thanks →
                </button>
                <input
                  ref={pantryFileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => e.target.files?.[0] && handlePantryFile(e.target.files[0])}
                />
              </div>
            )}

            {pantryStatus === "scanning" && (
              <div className="mb-4 rounded-2xl border-2 border-purple-200 bg-purple-50 p-4 text-center">
                <div className="text-2xl animate-spin-slow mb-1">🔍</div>
                <p className="text-sm font-bold text-purple-600">Scanning pantry...</p>
              </div>
            )}

            {pantryStatus === "done" && (
              <div className="mb-4 rounded-2xl border-2 border-purple-200 bg-purple-50 p-3 text-center">
                <p className="text-sm font-black text-purple-700">
                  ✅ Pantry scanned! {pantryCount} new ingredient{pantryCount !== 1 ? "s" : ""} added.
                </p>
              </div>
            )}

            <button
              onClick={() => onDone(ingredients.filter((_, i) => checked.has(i)), imagePreview)}
              disabled={checked.size === 0}
              className="w-full bg-gradient-to-r from-green-500 to-teal-500 text-white font-black text-xl py-4 rounded-2xl hover:from-green-600 hover:to-teal-600 transition-all transform hover:scale-105 shadow-lg disabled:opacity-40"
            >
              Use {checked.size} Ingredient{checked.size !== 1 ? "s" : ""}! 😋
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ── Cravings Screen ────────────────────────────────────────────────────────

interface CravingOption {
  label: string;
  emoji: string;
  value: string;
}

function CravingsScreen({
  apiKey,
  ingredients,
  onDone,
}: {
  apiKey: string;
  ingredients: Ingredient[];
  onDone: (cravings: string[]) => void;
}) {
  const [options, setOptions] = useState<CravingOption[]>([]);
  const [loading, setLoading] = useState(ingredients.length > 0);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [selectedFavs, setSelectedFavs] = useState<Set<number>>(new Set());
  const [custom, setCustom] = useState("");

  useEffect(() => {
    if (ingredients.length === 0) {
      setOptions(CRAVING_OPTIONS);
      return;
    }
    (async () => {
      try {
        const resp = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "x-api-key": apiKey,
            "anthropic-version": "2023-06-01",
            "content-type": "application/json",
            "anthropic-dangerous-direct-browser-access": "true",
          },
          body: JSON.stringify({
            model: "claude-sonnet-4-6",
            max_tokens: 512,
            messages: [{
              role: "user",
              content: `Based on these fridge/pantry ingredients: ${ingredients.map(i => i.name).join(", ")}, suggest 9 fun kid-friendly dinner craving categories that could realistically be made with these items. Return ONLY a valid JSON array (no markdown): [{"label":"string","emoji":"string","value":"string"}]. Keep labels short (2-3 words), fun, and exciting for kids. The value should be a short description of the meal style.`,
            }],
          }),
        });
        const data = await resp.json() as { content: { type: string; text: string }[] };
        const text = data.content.find(c => c.type === "text")?.text ?? "[]";
        const match = text.match(/\[[\s\S]*\]/);
        const parsed: CravingOption[] = match ? JSON.parse(match[0]) : [];
        const favLabels = FAMILY_FAVORITES.map(f => f.label.toLowerCase());
        const deduped = parsed.filter(opt =>
          !favLabels.some(fav => opt.label.toLowerCase().includes(fav) || fav.includes(opt.label.toLowerCase()))
        );
        setOptions(deduped.length >= 3 ? deduped : CRAVING_OPTIONS.filter(opt =>
          !favLabels.some(fav => opt.label.toLowerCase().includes(fav) || fav.includes(opt.label.toLowerCase()))
        ));
      } catch {
        setOptions(CRAVING_OPTIONS);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const toggle = (i: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  const toggleFav = (i: number) => {
    setSelectedFavs((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  const handleNext = () => {
    const picks = [...selected].map((i) => options[i].value);
    const favPicks = [...selectedFavs].map((i) => FAMILY_FAVORITES[i].value);
    if (custom.trim()) picks.push(custom.trim());
    const all = [...picks, ...favPicks];
    onDone(all.length ? all : ["anything delicious and family-friendly"]);
  };

  const totalSelected = selected.size + selectedFavs.size + (custom.trim() ? 1 : 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-100 via-yellow-100 to-lime-100 flex flex-col items-center justify-start p-4 pt-8">
      <div className="w-full max-w-2xl">
        <ProgressBar current="cravings" />

        <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 text-center">
          <div className="text-6xl mb-3 animate-float">😋</div>
          <h2 className="text-3xl font-black text-orange-600 mb-1">What are you craving?</h2>
          <p className="text-gray-500 mb-6 text-sm">
            {ingredients.length > 0
              ? "Based on what's in your fridge — pick your favorites! 🎯"
              : "Pick as many as you like! (or skip and we'll surprise you 🎲)"}
          </p>

          {loading ? (
            <div className="py-10 flex flex-col items-center gap-4">
              <div className="text-5xl animate-spin-slow">🍳</div>
              <p className="text-orange-500 font-bold">Checking what you can make...</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
              {options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => toggle(i)}
                  className={`craving-tile flex flex-col items-center gap-1 p-3 rounded-2xl border-2 font-bold text-sm transition-all duration-200 ${
                    selected.has(i)
                      ? "border-orange-400 bg-orange-50 text-orange-700 shadow-md selected"
                      : "border-gray-200 bg-white text-gray-600 hover:border-orange-200 hover:bg-orange-50"
                  }`}
                >
                  <span className="text-3xl">{opt.emoji}</span>
                  <span>{opt.label}</span>
                  {selected.has(i) && <span className="text-orange-500">✓</span>}
                </button>
              ))}
            </div>
          )}

          <div className="mb-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex-1 h-px bg-gray-200" />
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest whitespace-nowrap">⭐ Family Favorites</p>
              <div className="flex-1 h-px bg-gray-200" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {FAMILY_FAVORITES.map((fav, i) => (
                <button
                  key={i}
                  onClick={() => toggleFav(i)}
                  className={`craving-tile flex flex-col items-center gap-1 p-3 rounded-2xl border-2 font-bold text-sm transition-all duration-200 ${
                    selectedFavs.has(i)
                      ? "border-yellow-400 bg-yellow-50 text-yellow-700 shadow-md selected"
                      : "border-gray-200 bg-white text-gray-600 hover:border-yellow-200 hover:bg-yellow-50"
                  }`}
                >
                  <span className="text-3xl">{fav.emoji}</span>
                  <span>{fav.label}</span>
                  {selectedFavs.has(i) && <span className="text-yellow-500">✓</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <p className="text-sm font-bold text-gray-600 mb-2">Or type something specific:</p>
            <input
              type="text"
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              placeholder="e.g. Mom's Famous Ragu, Pancakes..."
              className="w-full border-2 border-orange-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-500"
            />
          </div>

          <button
            onClick={handleNext}
            disabled={loading}
            className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 text-white font-black text-xl py-4 rounded-2xl hover:from-orange-600 hover:to-yellow-600 transition-all transform hover:scale-105 shadow-lg disabled:opacity-40"
          >
            {totalSelected === 0 ? "Surprise Me! 🎲" : `Let's Cook! 🍳 (${totalSelected} picks)`}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Generating Screen ──────────────────────────────────────────────────────

const COOKING_MESSAGES = [
  "Stirring the pot... 🥄",
  "Preheating the oven... 🔥",
  "Chopping veggies... 🥕",
  "Seasoning to perfection... 🧂",
  "Plating your week... 🍽️",
  "Almost ready... ✨",
];

function GeneratingScreen() {
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setMsgIdx((i) => (i + 1) % COOKING_MESSAGES.length);
    }, 1200);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-200 via-pink-200 to-orange-200 flex flex-col items-center justify-center p-4">
      <ProgressBar current="generating" />
      <div className="text-center">
        <div className="text-7xl mb-6 flex justify-center gap-2">
          <span className="animate-spin-slow inline-block">👩🏼‍🍳</span>
          <span className="animate-spin-slow inline-block" style={{animationDirection: "reverse"}}>👩🏼‍🍳</span>
        </div>
        <h2 className="text-4xl font-black text-purple-700 mb-3">Chefs Hattie & Evelyn are cooking!</h2>
        <p className="text-2xl font-bold text-purple-600 mb-2">{COOKING_MESSAGES[msgIdx]}</p>
        <p className="text-gray-500">Creating your perfect week of meals...</p>
        <div className="flex justify-center gap-3 mt-8 text-5xl">
          {["🍅", "🧅", "🌽", "🧄", "🥩"].map((e, i) => (
            <span
              key={i}
              className="animate-bounce"
              style={{ animationDelay: `${i * 0.2}s` }}
            >
              {e}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Meal Detail Modal ──────────────────────────────────────────────────────

function MealModal({
  meal,
  colorClass,
  onClose,
  onRegenerate,
  regenerating,
}: {
  meal: DayMeal;
  colorClass: string;
  onClose: () => void;
  onRegenerate: (idea?: string) => void;
  regenerating: boolean;
}) {
  const [regenMode, setRegenMode] = useState<null | "choice" | "custom">(null);
  const [customIdea, setCustomIdea] = useState("");

  const handleDifferentMeal = () => setRegenMode("choice");
  const handleSuggest = () => { setRegenMode(null); onRegenerate(); };
  const handleCustomSubmit = () => {
    if (customIdea.trim()) { setRegenMode(null); onRegenerate(customIdea.trim()); setCustomIdea(""); }
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden animate-bounce-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`bg-gradient-to-r ${colorClass} p-6 text-center text-white`}>
          <div className="text-6xl mb-2">{meal.emoji}</div>
          <h3 className="text-2xl font-black">{meal.day}</h3>
          <p className="text-lg font-bold opacity-90">{meal.mealName}</p>
        </div>
        <div className="p-6 space-y-3">
          <p className="text-gray-600 text-sm leading-relaxed italic mb-4">"{meal.description}"</p>
          <div className="space-y-2">
            <div className="flex items-center gap-3 p-3 bg-red-50 rounded-xl border border-red-100">
              <span className="text-2xl">🥩</span>
              <div>
                <p className="text-xs font-bold text-red-500 uppercase tracking-wide">Protein</p>
                <p className="font-semibold text-gray-700">{meal.protein}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-xl border border-green-100">
              <span className="text-2xl">🥦</span>
              <div>
                <p className="text-xs font-bold text-green-500 uppercase tracking-wide">Veggie</p>
                <p className="font-semibold text-gray-700">{meal.vegetable}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-xl border border-yellow-100">
              <span className="text-2xl">🍚</span>
              <div>
                <p className="text-xs font-bold text-yellow-600 uppercase tracking-wide">Starch</p>
                <p className="font-semibold text-gray-700">{meal.starch}</p>
              </div>
            </div>
          </div>
          {regenMode === "choice" && (
            <div className="mt-3 p-3 bg-orange-50 rounded-xl border border-orange-200 space-y-2">
              <p className="text-xs font-black text-orange-600 uppercase tracking-wide text-center">How do you want to swap it?</p>
              <div className="flex gap-2">
                <button
                  onClick={handleSuggest}
                  disabled={regenerating}
                  className="flex-1 bg-orange-400 text-white font-bold py-2 px-2 rounded-xl text-xs hover:bg-orange-500 transition-all disabled:opacity-50"
                >
                  ✨ Suggest one!
                </button>
                <button
                  onClick={() => setRegenMode("custom")}
                  className="flex-1 bg-white text-orange-600 font-bold py-2 px-2 rounded-xl text-xs border border-orange-300 hover:bg-orange-50 transition-all"
                >
                  ✏️ I have an idea
                </button>
              </div>
              <button onClick={() => setRegenMode(null)} className="w-full text-gray-400 text-xs underline">Cancel</button>
            </div>
          )}

          {regenMode === "custom" && (
            <div className="mt-3 p-3 bg-orange-50 rounded-xl border border-orange-200 space-y-2">
              <p className="text-xs font-black text-orange-600 uppercase tracking-wide">What do you want instead?</p>
              <input
                type="text"
                value={customIdea}
                onChange={e => setCustomIdea(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleCustomSubmit()}
                placeholder="e.g. Chicken stir fry, Grilled salmon..."
                className="w-full border-2 border-orange-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-orange-400"
                autoFocus
              />
              <div className="flex gap-2">
                <button
                  onClick={handleCustomSubmit}
                  disabled={!customIdea.trim()}
                  className="flex-1 bg-orange-400 text-white font-bold py-2 rounded-xl text-xs hover:bg-orange-500 transition-all disabled:opacity-40"
                >
                  Make it! 🍳
                </button>
                <button onClick={() => setRegenMode(null)} className="flex-1 bg-white text-gray-500 font-bold py-2 rounded-xl text-xs border border-gray-200">Cancel</button>
              </div>
            </div>
          )}

          <div className="flex gap-2 mt-4">
            <button
              onClick={handleDifferentMeal}
              disabled={regenerating || regenMode !== null}
              className="flex-1 bg-orange-100 text-orange-600 font-bold py-2 px-3 rounded-xl hover:bg-orange-200 transition-all text-sm disabled:opacity-50"
            >
              {regenerating ? "🔄 Redoing..." : "🔄 Different Meal"}
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-gray-100 text-gray-600 font-bold py-2 px-3 rounded-xl hover:bg-gray-200 transition-all text-sm"
            >
              Close ✕
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Plan Screen ────────────────────────────────────────────────────────────

function PlanScreen({
  plan,
  apiKey,
  ingredients,
  cravings,
  onRestart,
}: {
  plan: MealPlan;
  apiKey: string;
  ingredients: Ingredient[];
  cravings: string[];
  onRestart: () => void;
}) {
  const [meals, setMeals] = useState<DayMeal[]>(plan.days);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [regeneratingIdx, setRegeneratingIdx] = useState<number | null>(null);
  const [showConfetti, setShowConfetti] = useState(true);
  const [ownedItems, setOwnedItems] = useState<Set<string>>(new Set());
  const [dismissedItems, setDismissedItems] = useState<Set<string>>(new Set());

  const allFridgeItems = Array.from(new Set(
    meals.flatMap(m => m.usedIngredients ?? [])
  )).sort();

  const allBuyItems = Array.from(new Set(
    meals.flatMap(m => m.needToBuy ?? [])
  )).filter(item =>
    !allFridgeItems.map(f => f.toLowerCase()).includes(item.toLowerCase()) &&
    !dismissedItems.has(item)
  ).sort();

  const toggleOwned = (item: string) => {
    setOwnedItems(prev => {
      const next = new Set(prev);
      next.has(item) ? next.delete(item) : next.add(item);
      return next;
    });
  };

  const dismissOwned = () => {
    setDismissedItems(prev => new Set([...prev, ...ownedItems]));
    setOwnedItems(new Set());
  };

  // Compute the upcoming Sunday (or today if today is Sunday)
  const upcomingSunday = (() => {
    const today = new Date();
    const daysUntilSunday = (7 - today.getDay()) % 7;
    const sun = new Date(today);
    sun.setDate(today.getDate() + daysUntilSunday);
    return sun;
  })();

  const getDayDate = (i: number) => {
    const d = new Date(upcomingSunday);
    d.setDate(upcomingSunday.getDate() + i);
    return d.toLocaleDateString("en-US", { month: "numeric", day: "numeric" });
  };

  useEffect(() => {
    const t = setTimeout(() => setShowConfetti(false), 4000);
    return () => clearTimeout(t);
  }, []);

  const regenerateDay = useCallback(async (idx: number, idea?: string) => {
    setRegeneratingIdx(idx);
    const day = DAYS[idx];
    try {
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 512,
          messages: [
            {
              role: "user",
              content: `Suggest a single family-friendly dinner for ${day}. ${idea ? `The family specifically wants: "${idea}". Build the meal around this idea.` : `Must differ from: ${meals.map((m) => m.mealName).join(", ")}.`} Available fridge ingredients: ${
                ingredients.map((i) => i.name).join(", ") || "common pantry staples"
              }. Cravings: ${cravings.join(", ")}. Include a protein, vegetable, and starch. Return ONLY valid JSON (no markdown): {"day":"${day}","mealName":"string","emoji":"string","protein":"string","vegetable":"string","starch":"string","description":"string","usedIngredients":["fridge items used, short names"],"needToBuy":["additional ingredients NOT in the fridge that must be purchased, short names, max 5"]}`,
            },
          ],
        }),
      });
      const data = await resp.json() as { content: { type: string; text: string }[] };
      const text = data.content.find((c) => c.type === "text")?.text ?? "{}";
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const newMeal: DayMeal = JSON.parse(jsonMatch[0]);
        setMeals((prev) => {
          const next = [...prev];
          next[idx] = newMeal;
          return next;
        });
        setSelectedIdx(null);
      }
    } catch {
      // silently fail
    } finally {
      setRegeneratingIdx(null);
    }
  }, [apiKey, ingredients, cravings, meals]);

  const handleEmailDad = () => {
    const upcomingSunday = (() => {
      const today = new Date();
      const d = new Date(today);
      d.setDate(today.getDate() + (7 - today.getDay()) % 7);
      return d;
    })();
    const getDate = (i: number) => {
      const d = new Date(upcomingSunday);
      d.setDate(upcomingSunday.getDate() + i);
      return d.toLocaleDateString("en-US", { month: "numeric", day: "numeric" });
    };

    const body = [
      "Here's the proposed meal plan for the week!\n",
      ...meals.map((m, i) =>
        `${m.day}, ${getDate(i)}: ${m.mealName}\n  • Protein: ${m.protein}\n  • Veggie: ${m.vegetable}\n  • Starch: ${m.starch}`
      ),
      allBuyItems.length > 0
        ? `\n🛒 Shopping list:\n${allBuyItems.filter(item => !ownedItems.has(item) && !dismissedItems.has(item)).map(i => `  • $${i}`).join("\n")}`
        : "",
      "\n— Sent from Peek-at-the-Week Creator 📅",
    ].join("\n");

    const mailto = `mailto:mlbrockdorf@uwalumni.com?subject=${encodeURIComponent("Proposed Meal Plan")}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-lime-100 via-green-100 to-teal-100 p-4 pb-20">
      {showConfetti && <Confetti />}
      <div className="max-w-2xl mx-auto">
        <ProgressBar current="plan" />

        <div className="text-center mb-6">
          <div className="text-5xl mb-2 animate-bounce">🎉</div>
          <h2 className="text-4xl font-black text-green-700">Your Week is Ready!</h2>
          <p className="text-gray-500 mt-1">Tap any meal card to see details or swap it out</p>
        </div>

        {(allBuyItems.length > 0 || allFridgeItems.length > 0) && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-5">
            {allBuyItems.length > 0 && (
              <div className="mb-3">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-black uppercase tracking-wider text-green-600">
                    🛒 Need to Buy — tap to mark as "have it"
                  </p>
                  {ownedItems.size > 0 && (
                    <button
                      onClick={dismissOwned}
                      className="text-xs font-black bg-green-500 text-white px-3 py-1 rounded-full hover:bg-green-600 transition-all"
                    >
                      Done ✓
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {allBuyItems.map((item) => (
                    <button
                      key={item}
                      onClick={() => toggleOwned(item)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border-2 transition-all ${
                        ownedItems.has(item)
                          ? "bg-gray-100 border-gray-200 text-gray-400 line-through"
                          : "bg-green-50 border-green-400 text-green-700 hover:bg-green-100"
                      }`}
                    >
                      {ownedItems.has(item) ? "✓" : "$"} {item}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {allFridgeItems.length > 0 && (
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-teal-600 mb-2">
                  🧊 Already in your fridge
                </p>
                <div className="flex flex-wrap gap-2">
                  {allFridgeItems.map((item) => (
                    <span key={item} className="inline-flex items-center gap-1 bg-teal-50 border border-teal-200 text-teal-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                      🧊 {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="space-y-3 mb-6">
          {meals.map((meal, i) => (
            <button
              key={i}
              onClick={() => setSelectedIdx(i)}
              className={`meal-card w-full rounded-2xl border-2 ${DAY_BG[i % DAY_BG.length]} p-4 flex items-center gap-4 text-left shadow-sm hover:shadow-md`}
            >
              <div className={`bg-gradient-to-br ${DAY_COLORS[i % DAY_COLORS.length]} w-14 h-14 rounded-xl flex items-center justify-center text-2xl shadow-md flex-shrink-0`}>
                {regeneratingIdx === i ? (
                  <span className="animate-spin-slow text-xl">🔄</span>
                ) : (
                  meal.emoji
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-black uppercase tracking-wider text-gray-500">{meal.day}, {getDayDate(i)}</p>
                <p className="font-black text-gray-800 text-base leading-tight truncate">{meal.mealName}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {meal.protein} · {meal.vegetable} · {meal.starch}
                </p>
                {meal.usedIngredients && meal.usedIngredients.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {meal.usedIngredients.map((ing, j) => (
                      <span key={j} className="inline-flex items-center gap-0.5 bg-teal-50 border border-teal-200 text-teal-700 text-xs font-semibold px-1.5 py-0.5 rounded-full">
                        🧊 {ing}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <span className="text-gray-300 text-xl flex-shrink-0">›</span>
            </button>
          ))}
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleEmailDad}
            className="flex-1 bg-white text-blue-600 font-bold py-3 px-4 rounded-2xl border-2 border-blue-200 hover:border-blue-400 transition-all text-sm shadow-sm"
          >
            📧 Email Plan to Dad
          </button>
          <button
            onClick={onRestart}
            className="flex-1 bg-gradient-to-r from-green-500 to-teal-500 text-white font-black py-3 px-4 rounded-2xl hover:from-green-600 hover:to-teal-600 transition-all text-sm shadow-md"
          >
            🔄 New Plan
          </button>
        </div>
      </div>

      {selectedIdx !== null && (
        <MealModal
          meal={meals[selectedIdx]}
          colorClass={DAY_COLORS[selectedIdx % DAY_COLORS.length]}
          onClose={() => setSelectedIdx(null)}
          onRegenerate={(idea?: string) => regenerateDay(selectedIdx, idea)}
          regenerating={regeneratingIdx === selectedIdx}
        />
      )}
    </div>
  );
}

// ── Main App ───────────────────────────────────────────────────────────────

export default function App() {
  const [step, setStep] = useState<Step>("welcome");
  const [apiKey, setApiKey] = useState<string>(() => localStorage.getItem("patw_apikey") ?? "");
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [cravings, setCravings] = useState<string[]>([]);
  const [plan, setPlan] = useState<MealPlan | null>(null);
  const [genError, setGenError] = useState("");

  const saveApiKey = (key: string) => {
    localStorage.setItem("patw_apikey", key);
    setApiKey(key);
    setStep("welcome");
  };

  const handleStart = () => {
    if (!apiKey) { setStep("apikey"); return; }
    setStep("scan");
  };

  const handleScanDone = (ings: Ingredient[], _img: string | null) => {
    setIngredients(ings);
    setStep("cravings");
  };

  const handleCravingsDone = async (chosen: string[]) => {
    setCravings(chosen);
    setStep("generating");
    setGenError("");

    try {
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 2048,
          messages: [
            {
              role: "user",
              content: `Create a fun, family-friendly 7-day dinner meal plan (Sunday through Saturday). Available fridge ingredients: ${
                ingredients.length
                  ? ingredients.map((i) => `${i.name} (${i.category})`).join(", ")
                  : "common pantry staples and grocery store items"
              }. The family's cravings: ${chosen.join("; ")}. Each meal MUST include a distinct protein, vegetable, and starch/grain component. Make meals kid-friendly and exciting! For each meal include: "usedIngredients" (fridge items actually used, short names, max 4) and "needToBuy" (additional ingredients NOT in the fridge list that need to be purchased, short names, max 5). Return ONLY valid JSON (no markdown, no extra text): {"days":[{"day":"Sunday","mealName":"string","emoji":"string","protein":"string","vegetable":"string","starch":"string","description":"string","usedIngredients":["ingredient1"],"needToBuy":["ingredient2"]}, ... 7 items total]}`,
            },
          ],
        }),
      });

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error((err as { error?: { message?: string } }).error?.message || `API error ${resp.status}`);
      }

      const data = await resp.json() as { content: { type: string; text: string }[] };
      const text = data.content.find((c) => c.type === "text")?.text ?? "{}";
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("Couldn't parse meal plan. Try again!");
      const parsed: MealPlan = JSON.parse(jsonMatch[0]);

      // Fill in missing days
      while (parsed.days.length < 7) {
        parsed.days.push({
          day: DAYS[parsed.days.length],
          mealName: "Family Favorite",
          emoji: "🍽️",
          protein: "Chicken",
          vegetable: "Mixed veggies",
          starch: "Rice",
          description: "A delicious home-cooked meal.",
        });
      }

      setPlan(parsed);
      setStep("plan");
    } catch (e) {
      setGenError(e instanceof Error ? e.message : "Something went wrong.");
      setStep("cravings");
    }
  };

  const handleRestart = () => {
    setIngredients([]);
    setCravings([]);
    setPlan(null);
    setStep("welcome");
  };

  if (step === "apikey") return <ApiKeyScreen onSave={saveApiKey} />;
  if (step === "welcome") return <WelcomeScreen onStart={handleStart} />;
  if (step === "scan") return <ScanScreen apiKey={apiKey} onDone={handleScanDone} />;
  if (step === "cravings") return (
    <div>
      {genError && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-red-500 text-white px-6 py-3 rounded-2xl shadow-xl text-sm font-bold">
          ⚠️ {genError}
        </div>
      )}
      <CravingsScreen apiKey={apiKey} ingredients={ingredients} onDone={handleCravingsDone} />
    </div>
  );
  if (step === "generating") return <GeneratingScreen />;
  if (step === "plan" && plan) return (
    <PlanScreen
      plan={plan}
      apiKey={apiKey}
      ingredients={ingredients}
      cravings={cravings}
      onRestart={handleRestart}
    />
  );

  return null;
}
