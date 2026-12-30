import React from 'react';
import { Image, StyleSheet, View, type ViewStyle } from 'react-native';
import { darkColors, type AppColors } from '../theme';

// Paper texture and decorative scenery.
export const paperElevation: ViewStyle = { shadowColor: '#243344', shadowOpacity: 0.11, shadowRadius: 11, shadowOffset: { width: 0, height: 5 }, elevation: 2 };
export function PaperTexture({ dark = false }: {dark?: boolean}) {
  if (dark) return null;
  return <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
    <Image source={require('../../assets/images/guanshi-paper.png')} resizeMode="repeat" style={[StyleSheet.absoluteFill,{width:'100%',height:'100%',opacity:0.18}]}/>
  </View>;
}

// Decorative scenery from the supplied UI reference.
export function InkLandscape({colors,style,subtle=false,sun=false}:{colors:AppColors;style?:ViewStyle;subtle?:boolean;sun?:boolean}) {
  const dark = colors.background === darkColors.background;
  return <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[{position:'absolute',left:0,right:0,bottom:0,height:110,opacity:dark?.07:subtle?.23:.5,overflow:'hidden'},style]}>
    <Image source={require('../../assets/images/guanshi/mountains.webp')} resizeMode="cover"
      style={[StyleSheet.absoluteFill,{width:'100%',height:'100%',transform:sun?[]:[{scaleX:-1}]}]}/>
  </View>;
}
