'use client';

interface LayoutControlsProps {
  columns: 1 | 2 | 3;
  spacing: 'compact' | 'normal' | 'spacious';
  alignment: 'left' | 'center' | 'right';
  onChange: (updates: { columns?: 1 | 2 | 3; spacing?: 'compact' | 'normal' | 'spacious'; alignment?: 'left' | 'center' | 'right' }) => void;
}

export const LayoutControls = ({ columns, spacing, alignment, onChange }: LayoutControlsProps) => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">Columns</label>
        <div className="flex gap-2">
          {([1, 2, 3] as const).map((num) => (
            <button
              key={num}
              onClick={() => onChange({ columns: num })}
              className={`flex-1 rounded-md border py-2 text-sm font-medium transition-colors ${
                columns === num
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
              }`}
            >
              {num}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">Spacing</label>
        <div className="flex gap-2">
          {(['compact', 'normal', 'spacious'] as const).map((s) => (
            <button
              key={s}
              onClick={() => onChange({ spacing: s })}
              className={`flex-1 rounded-md border py-2 text-sm font-medium capitalize transition-colors ${
                spacing === s
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">Alignment</label>
        <div className="flex gap-2">
          {(['left', 'center', 'right'] as const).map((a) => (
            <button
              key={a}
              onClick={() => onChange({ alignment: a })}
              className={`flex-1 rounded-md border py-2 text-sm font-medium capitalize transition-colors ${
                alignment === a
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
