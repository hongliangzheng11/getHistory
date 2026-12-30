import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { chooseBackupFile, saveBackupFile } from '../context/backupFiles';
import { backupStats, parseLearningBackup, restoreState, type LearningBackup, type RestoreMode } from '../context/learningBackup';
import type { LearningState } from '../context/learning';
import { Card, SectionHeading, useColors } from './AppUI';

function Stats({label,state}:{label:string;state:LearningState}) {
  const c=useColors(), n=backupStats(state);
  return <View style={styles.stats}>
    <Text style={{color:c.ink,fontWeight:'700'}}>{label}</Text>
    <Text style={{color:c.muted,lineHeight:22}}>收藏 {n.favorites} · 已读 {n.read} · 浏览 {n.recent}</Text>
    <Text style={{color:c.muted,lineHeight:22}}>阅读位置 {n.positions} · 答题记录 {n.quiz}</Text>
    {(state.notes || state.timelines) && <Text style={{color:c.muted,lineHeight:22}}>个人笔记 {Object.keys(state.notes ?? {}).length} · 自建时间轴 {Object.keys(state.timelines ?? {}).length}</Text>}
    {state.plan && <Text style={{color:c.muted,lineHeight:22}}>学习计划 {state.plan.duration} 天 · {state.plan.ids.length} 篇</Text>}
    {state.recall && <Text style={{color:c.muted,lineHeight:22}}>间隔回忆记录 {Object.keys(state.recall).length} 条</Text>}
    {state.pilot && <Text style={{color:c.muted,lineHeight:22}}>学习测评 {Object.keys(state.pilot).length} 个专题</Text>}
  </View>;
}

function Action({label,onPress,disabled=false,primary=false}:{label:string;onPress:()=>void;disabled?:boolean;primary?:boolean}) {
  const c=useColors();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled}} disabled={disabled} onPress={onPress}
    style={[styles.button,{borderColor:c.line,backgroundColor:primary?c.green:c.paperAlt,opacity:disabled?0.5:1}]}>
    <Text style={{color:primary?c.paper:c.ink,fontWeight:'700',textAlign:'center',lineHeight:22}}>{label}</Text>
  </Pressable>;
}

type Preview = { snapshot: LearningBackup; local: LearningState; source: 'file' | 'rollback' };

export function LearningBackupCard() {
  const app=useApp(), c=useColors();
  const [busy,setBusy]=useState(false);
  const [preview,setPreview]=useState<Preview|null>(null);
  const [mode,setMode]=useState<RestoreMode>('merge');
  const [notice,setNotice]=useState<{text:string;error:boolean}|null>(null);
  const disabled=busy||!app.backupReady;
  const announce=(text:string,error=false)=>setNotice({text,error});
  async function run(action:()=>Promise<void>) {
    setBusy(true); setNotice(null);
    try { await action(); }
    catch(error) { announce(error instanceof Error?error.message:'操作未成功，请重试。学习记录不会被主动清除。',true); }
    finally { setBusy(false); }
  }
  function exportFile() {
    void run(async()=>{
      const raw=await app.exportLearningBackup();
      const filename=await saveBackupFile(raw);
      announce(Platform.OS==='web'?'已发起浏览器本地下载：'+filename+'。请确认浏览器已保存文件。':'备份已保存并校验：'+filename);
    });
  }
  function openFile() {
    void run(async()=>{
      const raw=await chooseBackupFile();
      if(raw===null) { announce('已取消选择，学习记录未修改。');return; }
      const snapshot=parseLearningBackup(raw);
      const local=parseLearningBackup(await app.exportLearningBackup()).state;
      // Preflight both modes before exposing any import action.
      restoreState(local,snapshot,'replace');
      setPreview({snapshot,local,source:'file'});setMode('merge');
    });
  }
  function openRollback() {
    void run(async()=>{
      const snapshot=await app.getRestorePoint();
      if(!snapshot){announce('暂无上次导入前的本机回退记录。');return;}
      const local=parseLearningBackup(await app.exportLearningBackup()).state;
      setPreview({snapshot,local,source:'rollback'});setMode('replace');
    });
  }
  function restore() {
    if(!preview) return;
    void run(async()=>{
      await app.restoreLearningBackup(preview.snapshot,mode);
      setPreview(null);
      announce(mode==='merge'?'学习记录已合并并成功保存；可查看本次导入前的回退记录。':'学习记录已替换并成功保存；可查看本次替换前的回退记录。');
    });
  }
  let result: LearningState | null=null, previewError='';
  if(preview) {
    try {result=restoreState(preview.local,preview.snapshot,mode);}
    catch(error) {previewError=error instanceof Error?error.message:'无法生成导入预览。';}
  }
  return <>
    <SectionHeading title="学习记录备份" />
    <Card style={styles.card}>
      <Text style={{color:c.ink,lineHeight:23}}>仅保存在设备本地，不联网。备份包括收藏、浏览、已读、阅读位置、答题记录与阅读设置。文件未加密，请自行保管。</Text>
      {!app.backupReady && <Text style={{color:c.muted,lineHeight:21}}>正在等待学习记录保存完成；如出现存储错误，请先重试。</Text>}
      {!preview && <>
        <Action label="导出学习记录备份" onPress={exportFile} disabled={disabled} primary/>
        <Action label="选择备份文件导入" onPress={openFile} disabled={disabled}/>
        <Action label="查看上次导入前记录" onPress={openRollback} disabled={disabled}/>
      </>}
      {preview && <View style={[styles.preview,{borderColor:c.line}]}>
        <Text style={{color:c.ink,fontWeight:'700',fontSize:16}}>导入预览 · 尚未修改记录</Text>
        <Text style={{color:c.muted,lineHeight:22}}>备份时间（UTC）：{preview.snapshot.exportedAt.replace('T',' ').slice(0,19)}</Text>
        <Stats label="当前本机记录（预览时）" state={preview.local}/>
        <Stats label={preview.source==='rollback'?'上次导入前记录':'选中文件中的记录'} state={preview.snapshot.state}/>
        {preview.source==='file' && <View style={styles.options}>
          <Pressable accessibilityRole="radio" accessibilityState={{checked:mode==='merge',disabled}} disabled={disabled} onPress={()=>setMode('merge')} style={[styles.option,{borderColor:mode==='merge'?c.green:c.line}]}>
            <Text style={{color:c.ink,fontWeight:'700'}}>合并（推荐）</Text>
            <Text style={{color:c.muted,lineHeight:21}}>同名时间轴合并史事，内容不同的同一处笔记保留两份文字。</Text>
            <Text style={{color:c.muted,lineHeight:21}}>已有学习计划时保留本机计划，间隔回忆记录取最近一次。</Text>
            <Text style={{color:c.muted,lineHeight:21}}>测评记录一致时补齐后续轮次，冲突时保留本机进度。</Text>
            <Text style={{color:c.muted,lineHeight:21}}>收藏、已读与浏览去重合并；相同阅读位置保留本机记录；答题按最新作答日、同日较多次数取单个记录，不重复累加；设置保留本机。</Text>
          </Pressable>
          <Pressable accessibilityRole="radio" accessibilityState={{checked:mode==='replace',disabled}} disabled={disabled} onPress={()=>setMode('replace')} style={[styles.option,{borderColor:mode==='replace'?c.accent:c.line}]}>
            <Text style={{color:c.ink,fontWeight:'700'}}>替换全部记录</Text>
            <Text style={{color:c.muted,lineHeight:21}}>当前收藏、学习记录、阅读设置将被选中的完整备份替换。</Text>
          </Pressable>
        </View>}
        {result && <Stats label={mode==='merge'?'确认后预计合并结果':'确认后预计替换结果'} state={result}/>}
        {!!previewError && <Text accessibilityRole="alert" style={{color:c.accent,lineHeight:22}}>{previewError}</Text>}
        <Text style={{color:mode==='replace'?c.accent:c.muted,lineHeight:22}}>确认后会先保存在当时本机的完整回退记录，再写入新记录。{mode==='replace'?'请确认确实要替换当前全部学习数据。':'合并以确认时最新的本机记录为准。'}旧版条目若本版本未收录，仍会保留其记录编号。</Text>
        <Action label={mode==='replace'?'确认替换全部学习记录':'确认合并学习记录'} onPress={restore} disabled={disabled||!result} primary/>
        <Action label="取消导入" onPress={()=>{setPreview(null);announce('已取消导入，学习记录未修改。');}} disabled={busy}/>
      </View>}
      {notice && <Text accessibilityRole={notice.error?'alert':Platform.OS==='web'?'status':undefined} accessibilityLiveRegion={notice.error?'assertive':'polite'} style={{color:notice.error?c.accent:c.green,lineHeight:23}}>{notice.text}</Text>}
    </Card>
  </>;
}

const styles=StyleSheet.create({
  card:{gap:12,paddingVertical:14},
  button:{minHeight:48,borderWidth:1,borderRadius:12,justifyContent:'center',paddingVertical:10,paddingHorizontal:12},
  preview:{borderTopWidth:StyleSheet.hairlineWidth,paddingTop:12,gap:12},
  stats:{gap:2},
  options:{gap:8},
  option:{minHeight:48,borderWidth:1,borderRadius:12,padding:12,gap:6},
});

