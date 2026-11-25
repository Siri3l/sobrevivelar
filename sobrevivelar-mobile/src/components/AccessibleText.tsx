import { forwardRef, type ComponentRef } from 'react';
import { StyleSheet, Text as NativeText, TextInput as NativeInput, type TextProps, type TextInputProps } from 'react-native';
import { useReading } from '@/lib/readingPreferences';

function typography(style: TextProps['style'], scale: number, spaced: boolean, fallback: number) {
  const original = StyleSheet.flatten(style);
  const size = original?.fontSize ?? fallback;
  return {
    fontSize: Math.round(size * scale),
    lineHeight: original?.lineHeight || spaced
      ? Math.round((original?.lineHeight ?? size * 1.35) * scale * (spaced ? 1.16 : 1))
      : undefined,
  };
}

export const Text = forwardRef<ComponentRef<typeof NativeText>, TextProps>(function Text({ style, ...props }, ref) {
  const { scale, spaced } = useReading();
  return <NativeText ref={ref} {...props} style={scale === 1 && !spaced ? style : [style, typography(style, scale, spaced, 14)]} />;
});

export const TextInput = forwardRef<ComponentRef<typeof NativeInput>, TextInputProps>(function TextInput({ style, ...props }, ref) {
  const { scale, spaced } = useReading();
  return <NativeInput ref={ref} {...props} style={scale === 1 && !spaced ? style : [style, typography(style, scale, spaced && !!props.multiline, 16)]} />;
});
