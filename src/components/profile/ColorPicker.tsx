import { useState, useEffect } from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { RotateCcw, AlertTriangle } from 'lucide-react';
import { isValidHex, normalizeHex, hasGoodContrast } from '@/hooks/useCustomColors';

interface ColorPickerProps {
  label: string;
  description: string;
  value: string | null;
  onChange: (color: string | null) => void;
  checkContrast?: boolean;
  contrastBackground?: string;
}

export function ColorPicker({
  label,
  description,
  value,
  onChange,
  checkContrast = false,
  contrastBackground = '#FFFFFF',
}: ColorPickerProps) {
  const [hexInput, setHexInput] = useState(value || '');
  const [hasContrastWarning, setHasContrastWarning] = useState(false);

  useEffect(() => {
    setHexInput(value || '');
  }, [value]);

  useEffect(() => {
    if (checkContrast && value) {
      const hasGood = hasGoodContrast(value, contrastBackground);
      setHasContrastWarning(!hasGood);
    } else {
      setHasContrastWarning(false);
    }
  }, [value, checkContrast, contrastBackground]);

  const handleColorPickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const color = e.target.value.toUpperCase();
    setHexInput(color);
    onChange(color);
  };

  const handleHexInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value.toUpperCase();
    
    // Allow typing # at the beginning
    if (!input.startsWith('#') && input.length > 0) {
      input = '#' + input;
    }
    
    setHexInput(input);

    // Only update if valid hex
    if (isValidHex(input)) {
      onChange(normalizeHex(input));
    }
  };

  const handleReset = () => {
    setHexInput('');
    onChange(null);
  };

  const displayColor = value || '#F97316'; // Default warm orange

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <Label className="text-sm font-medium">{label}</Label>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
        {value && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="h-8 px-2 text-xs"
          >
            <RotateCcw className="h-3 w-3 mr-1" />
            Padrão
          </Button>
        )}
      </div>

      <div className="flex items-center gap-3">
        {/* Color preview and picker */}
        <div className="relative">
          <div
            className="w-12 h-12 rounded-lg border-2 border-border overflow-hidden cursor-pointer shadow-soft"
            style={{ backgroundColor: displayColor }}
          >
            <input
              type="color"
              value={displayColor}
              onChange={handleColorPickerChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              title="Selecionar cor"
            />
          </div>
        </div>

        {/* Hex input */}
        <div className="flex-1">
          <Input
            type="text"
            value={hexInput}
            onChange={handleHexInputChange}
            placeholder="#F97316"
            maxLength={7}
            className="font-mono uppercase"
          />
        </div>
      </div>

      {/* Contrast warning */}
      {hasContrastWarning && (
        <div className="flex items-center gap-2 text-warning text-xs p-2 bg-warning/10 rounded-lg">
          <AlertTriangle className="h-4 w-4 flex-shrink-0" />
          <span>Esta cor pode ter contraste insuficiente. Considere escolher uma cor mais escura ou mais clara.</span>
        </div>
      )}

      {/* Preview samples */}
      {value && (
        <div className="flex items-center gap-2 pt-2">
          <span className="text-xs text-muted-foreground">Preview:</span>
          <Button size="sm" className="h-7 px-3 text-xs">
            Botão
          </Button>
          <div
            className="w-5 h-5 rounded"
            style={{ backgroundColor: displayColor }}
          />
        </div>
      )}
    </div>
  );
}
