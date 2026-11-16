import Feather from '@expo/vector-icons/Feather';
import type { ReactNode } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Text } from '@/components/AccessibleText';
import { colors, font } from '@/theme';

const mark = require('../../assets/brand/mark.png');
const logo = require('../../assets/brand/logo.png');

export function BrandMark() {
  return <Image source={mark} style={s.mark} resizeMode="contain" accessible={false} />;
}

export function BrandLogo() {
  return <Image source={logo} style={s.logo} resizeMode="contain" accessible accessibilityLabel="SobreviveLar" />;
}

export function PageHeading({ title, detail, action }: { title: string; detail: string; action?: ReactNode }) {
  return (
    <View style={s.heading}>
      <View style={s.top}><BrandMark />{action}</View>
      <Text accessibilityRole="header" style={s.title}>{title}</Text>
      <Text style={s.detail}>{detail}</Text>
    </View>
  );
}

export function IconStamp({ name }: { name: React.ComponentProps<typeof Feather>['name'] }) {
  return <View style={s.stamp}><Feather aria-hidden name={name} size={20} color={colors.brand} /></View>;
}

const s = StyleSheet.create({
  mark: { width: 39, height: 33 },
  logo: { width: '100%', maxWidth: 268, height: 48 },
  heading: { marginBottom: 22 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { marginTop: 14, color: colors.text, fontFamily: font.heavy, fontSize: 30, lineHeight: 37, letterSpacing: -0.8 },
  detail: { marginTop: 6, color: colors.muted, fontFamily: font.regular, fontSize: 15, lineHeight: 23 },
  stamp: { width: 44, height: 44, borderRadius: 13, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
});
