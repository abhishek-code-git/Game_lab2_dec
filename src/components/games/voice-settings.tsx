"use client";

import { useEffect, useState } from "react";
import { Volume2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { setVoiceSettings, speakPrompt } from "@/lib/sound";

const FESTIVAL_LIST = [
  { id: "diwali", label: "Diwali" },
  { id: "holi", label: "Holi" },
  { id: "eid", label: "Eid" },
  { id: "christmas", label: "Christmas" },
  { id: "rakhi", label: "Raksha Bandhan" },
  { id: "pongal", label: "Pongal / Onam" },
  { id: "baisakhi", label: "Baisakhi" },
] as const;

export function VoiceSettings() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [value, setValue] = useState({ en: "", hi: "", rate: 0.72, volume: 0.55 });
  const [enabledFestivals, setEnabledFestivals] = useState<string[]>(
    FESTIVAL_LIST.map((f) => f.id),
  );
  const [id, setId] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const update = () => setVoices(window.speechSynthesis?.getVoices() ?? []);
    update();
    window.speechSynthesis?.addEventListener("voiceschanged", update);
    void supabase
      .from("school_settings")
      .select("id,voice_settings")
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setId(data.id);
          const v = data.voice_settings;
          if (v && typeof v === "object" && !Array.isArray(v)) {
            const next = {
              en: typeof v["en"] === "string" ? v["en"] : "",
              hi: typeof v["hi"] === "string" ? v["hi"] : "",
              rate: typeof v["rate"] === "number" ? v["rate"] : 0.72,
              volume: typeof v["volume"] === "number" ? v["volume"] : 0.55,
            };
            setValue(next);
            setVoiceSettings(next);
            if (Array.isArray(v["festivals"])) {
              setEnabledFestivals(
                v["festivals"].filter((x): x is string => typeof x === "string"),
              );
            }
          }
        }
      });
    return () => window.speechSynthesis?.removeEventListener("voiceschanged", update);
  }, []);

  return (
    <section className="space-y-4 border-t border-border pt-5">
      <h3 className="font-semibold">Voice and gentle sound</h3>
      {(["en", "hi"] as const).map((l) => (
        <div key={l} className="flex flex-wrap gap-2">
          <label className="flex-1 text-sm">
            {l === "en" ? "English voice" : "Hindi voice"}
            <select
              className="game-field"
              value={value[l]}
              onChange={(e) => setValue({ ...value, [l]: e.target.value })}
            >
              <option value="">Best available voice</option>
              {voices
                .filter((v) => v.lang.toLowerCase().startsWith(l))
                .map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name}
                  </option>
                ))}
            </select>
          </label>
          <Button
            className="self-end"
            type="button"
            variant="outline"
            title="Preview voice"
            onClick={() => {
              setVoiceSettings(value);
              speakPrompt(
                l === "en"
                  ? "Hello from The Centennial School! Let us explore and learn together."
                  : "नमस्ते! द सेंटेंनियल स्कूल में आपका स्वागत है। आओ साथ में सीखें।",
                l,
              );
            }}
          >
            <Volume2 />
          </Button>
        </div>
      ))}
      <label className="block text-sm">
        Voice speed · {value.rate.toFixed(2)} (lower = slower &amp; clearer for children)
        <input
          className="w-full accent-primary"
          type="range"
          min="0.55"
          max="1.0"
          step="0.05"
          value={value.rate}
          onChange={(e) => setValue({ ...value, rate: Number(e.target.value) })}
        />
      </label>
      <label className="block text-sm">
        Master volume · {Math.round(value.volume * 100)}%
        <input
          className="w-full accent-primary"
          type="range"
          min="0"
          max="0.6"
          step="0.05"
          value={value.volume}
          onChange={(e) => {
            const next = { ...value, volume: Number(e.target.value) };
            setValue(next);
            setVoiceSettings(next);
          }}
        />
      </label>

      <div className="space-y-2 border-t border-border pt-4">
        <p className="text-sm font-semibold">Festival Friends policy toggles</p>
        <p className="text-xs text-muted-foreground">
          Choose which festivals appear in the Festival Friends activity for your school.
        </p>
        <div className="flex flex-wrap gap-3">
          {FESTIVAL_LIST.map((f) => {
            const checked = enabledFestivals.includes(f.id);
            return (
              <label key={f.id} className="flex items-center gap-1.5 text-sm">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) =>
                    setEnabledFestivals((prev) =>
                      e.target.checked
                        ? [...prev, f.id]
                        : prev.filter((id) => id !== f.id),
                    )
                  }
                />
                {f.label}
              </label>
            );
          })}
        </div>
      </div>

      <Button
        type="button"
        disabled={!id}
        onClick={async () => {
          const { error } = await supabase
            .from("school_settings")
            .update({ voice_settings: { ...value, festivals: enabledFestivals } })
            .eq("id", id);
          setNotice(
            error ? "Voice settings could not be saved." : "Voice & festival settings saved.",
          );
          setVoiceSettings(value);
        }}
      >
        <Save />
        Save voice settings
      </Button>
      {notice && (
        <p role="status" className="text-sm">
          {notice}
        </p>
      )}
    </section>
  );
}
