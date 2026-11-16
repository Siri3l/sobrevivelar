import { colors } from '@/theme';

export function FontSizeSlider({ percent, onChange }: { percent: number; onChange: (value: number) => void }) {
  return <input type="range" aria-label="Tamanho da fonte" aria-valuetext={percent + ' por cento'}
    min={100} max={160} step={5} value={percent}
    onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
    style={{ accentColor: colors.primary, flex: 1, minWidth: 0, minHeight: 44, margin: 0 }} />;
}
