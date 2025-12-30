'use client';

import { TemplateCustomization } from '@/types/template';
import { ColorPicker } from './ColorPicker';
import { FontSelector } from './FontSelector';
import { LayoutControls } from './LayoutControls';

interface CustomizationPanelProps {
  customization: TemplateCustomization;
  onChange: (customization: TemplateCustomization) => void;
}

export const CustomizationPanel = ({ customization, onChange }: CustomizationPanelProps) => {
  const updateColors = (colors: Partial<TemplateCustomization['colors']>) => {
    onChange({
      ...customization,
      colors: { ...customization.colors, ...colors },
    });
  };

  const updateFonts = (fonts: Partial<TemplateCustomization['fonts']>) => {
    onChange({
      ...customization,
      fonts: { ...customization.fonts, ...fonts },
    });
  };

  const updateLayout = (layout: Partial<TemplateCustomization['layout']>) => {
    onChange({
      ...customization,
      layout: { ...customization.layout, ...layout },
    });
  };

  return (
    <div className="flex flex-col gap-8">
      <section>
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Colors</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ColorPicker
            label="Primary"
            value={customization.colors.primary}
            onChange={(v) => updateColors({ primary: v })}
          />
          <ColorPicker
            label="Secondary"
            value={customization.colors.secondary}
            onChange={(v) => updateColors({ secondary: v })}
          />
          <ColorPicker
            label="Accent"
            value={customization.colors.accent}
            onChange={(v) => updateColors({ accent: v })}
          />
          <ColorPicker
            label="Background"
            value={customization.colors.background}
            onChange={(v) => updateColors({ background: v })}
          />
          <ColorPicker
            label="Text"
            value={customization.colors.text}
            onChange={(v) => updateColors({ text: v })}
          />
        </div>
      </section>

      <div className="h-px bg-gray-200" />

      <section>
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Fonts</h3>
        <div className="flex flex-col gap-4">
          <FontSelector
            label="Heading Font"
            value={customization.fonts.heading}
            onChange={(v) => updateFonts({ heading: v })}
          />
          <FontSelector
            label="Body Font"
            value={customization.fonts.body}
            onChange={(v) => updateFonts({ body: v })}
          />
        </div>
      </section>

      <div className="h-px bg-gray-200" />

      <section>
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Layout</h3>
        <LayoutControls
          columns={customization.layout.columns}
          spacing={customization.layout.spacing}
          alignment={customization.layout.alignment}
          onChange={updateLayout}
        />
      </section>
    </div>
  );
};
