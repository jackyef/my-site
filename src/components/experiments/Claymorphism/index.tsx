import { useState } from 'react';
import copy from 'clipboard-copy';
import { CopyIcon, RotateCcwIcon } from 'lucide-react';

import { Button } from '@/components/common/Button';
import { Surface } from '@/components/common/Surface';
import { highlight } from '@/components/common/CodeHighlight';
import { toast } from '@/lib/toast';

import { ClayShapes, defaults, useShadow } from './ClayShapes';

export const ClaymorphismTools = () => {
  const [settings, setSettings] = useState(defaults);
  const { boxShadow, boxShadowCss } = useShadow(settings);
  const copyCss = async () => {
    try {
      await copy(boxShadowCss);
      toast({ text: 'CSS copied' });
    } catch {
      toast({ text: 'Copy failed. Select the CSS to copy it manually.' });
    }
  };
  return (
    <>
      <Surface rounded="xl" className="overflow-hidden">
        <div
          data-lab-stage
          className="grid place-items-center h-52 sm:h-72 bg-[#fce1c9]"
        >
          <ClayShapes boxShadow={boxShadow} large />
        </div>
        <div className="grid sm:grid-cols-[1fr_1fr_auto] gap-4 sm:gap-8 p-5 sm:p-6 text-sm">
          {(
            [
              ['angle', 'Light angle', 0, 360, '°'],
              ['elevation', 'Elevation', 10, 100, '%'],
            ] as const
          ).map(([key, label, min, max, unit]) => (
            <div key={key} className="min-w-0">
              <div className="flex justify-between gap-2">
                <label htmlFor={key}>{label}</label>
                <span className="tabular-nums text-(--color-ink-2)">
                  {settings[key]}
                  {unit}
                </span>
              </div>
              <input
                type="range"
                className="w-full h-11 cursor-pointer accent-(--color-accent-text)"
                id={key}
                min={min}
                max={max}
                value={settings[key]}
                aria-valuetext={settings[key] + unit}
                onChange={(e) =>
                  setSettings({ ...settings, [key]: e.target.valueAsNumber })
                }
              />
            </div>
          ))}
          <label className="flex items-center justify-between sm:block">
            Shadow color
            <span className="relative flex items-center gap-2 h-11 font-mono text-(--color-ink-2) rounded-md focus-within:ring-2">
              <span
                className="size-6 rounded-full shadow-inner"
                style={{ backgroundColor: settings.color }}
              />
              {settings.color}
              <input
                aria-label="Shadow color"
                className="absolute inset-0 size-full opacity-0 cursor-pointer"
                type="color"
                value={settings.color}
                onChange={(e) =>
                  setSettings({ ...settings, color: e.target.value })
                }
              />
            </span>
          </label>
        </div>
      </Surface>
      <div className="flex justify-center pr-6 sm:pr-0 sm:justify-between gap-2 mt-4 mb-2">
        <Button
          variant="ghost"
          size="sm"
          className="gap-2 min-h-11 cursor-pointer"
          onClick={() => setSettings(defaults)}
        >
          <RotateCcwIcon size={15} aria-hidden />
          Reset
        </Button>
        <Button
          size="sm"
          className="gap-2 min-h-11 cursor-pointer"
          onClick={copyCss}
        >
          <CopyIcon size={15} aria-hidden />
          Copy CSS
        </Button>
      </div>
      <pre className="bg-(--code-bg) p-5 rounded-xl whitespace-pre-wrap break-words text-[13px] leading-relaxed">
        <code className="language-css text-(--code-base)">
          {highlight(boxShadowCss, 'css')}
        </code>
      </pre>
    </>
  );
};
