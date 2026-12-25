import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { darkColors, lightColors } from '../theme';

// An app-wide, dismissible notice: a rejected favorite/read/quiz operation
// must not look like success even when it happens outside My/Review.
export function LearningWriteNotice({visible, darkMode, dismiss}:{visible:boolean;darkMode:boolean;dismiss:()=>void}) {
  const insets=useSafeAreaInsets();
  const colors=darkMode?darkColors:lightColors;
  if(!visible) return null;
  return <View style={[styles.banner,{top:insets.top+6,backgroundColor:colors.paper,borderColor:colors.accent}]}>
    <Text accessibilityRole="alert" accessibilityLiveRegion="assertive" style={[styles.text,{color:colors.ink}]}>{'\u672c\u6b21\u64cd\u4f5c\u8d85\u51fa\u5b66\u4e60\u8bb0\u5f55\u5bb9\u91cf\u6216\u683c\u5f0f\u9650\u5236\uff0c\u672a\u4fdd\u5b58\u3002\u539f\u6709\u8bb0\u5f55\u4ecd\u4fdd\u7559\u3002\u53ef\u4ece\u201c\u6211\u7684\u201d\u5bfc\u51fa\u5907\u4efd\uff0c\u51cf\u5c11\u4e0d\u9700\u8981\u7684\u8bb0\u5f55\u540e\u91cd\u8bd5\u3002'}</Text>
    <Pressable accessibilityRole="button" onPress={dismiss} style={styles.action}><Text style={{color:colors.accent,fontWeight:'700'}}>{'\u5173\u95ed\u63d0\u793a'}</Text></Pressable>
  </View>;
}
const styles=StyleSheet.create({
  banner:{position:'absolute',alignSelf:'center',width:'94%',maxWidth:450,borderWidth:1,borderRadius:14,padding:12,zIndex:100,elevation:16,gap:4},
  text:{fontSize:14,lineHeight:22},action:{minHeight:44,minWidth:44,alignSelf:'flex-end',justifyContent:'center',paddingHorizontal:8},
});
