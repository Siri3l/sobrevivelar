export const colors = {
  brand: '#CC5500', dark: '#161617', graphite: '#2D2D2D',
  primary: '#A54000', primaryLight: '#F7E8DC', bg: '#F7F6EE', card: '#FFFFFF',
  text: '#161617', muted: '#59534E', border: '#DAD4CA', neutral: '#F2F2F2',
  warnBg: '#FBEBDC', warnText: '#873700', dangerBg: '#FDECEA', dangerText: '#9B1C1C',
};

export const font = {
  regular: 'Manrope_400Regular', semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold', heavy: 'Manrope_800ExtraBold',
};

export const page = { maxWidth: 620, width: '100%' as const, alignSelf: 'center' as const };

export const riskLabel: Record<string, string> = {
  low: 'Risco baixo', medium: 'Atenção', high: 'Risco alto', emergency: 'Emergência',
};
