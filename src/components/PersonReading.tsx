import { Text, View, StyleSheet, Pressable } from 'react-native';
import { AppLink as Link } from '../navigation';
import { type Person } from '../data/shiji';
import { personLifeTimeline, personReadingSources } from '../data/personReading';
import { personDossier, personDossierEvidenceRows } from '../data/personDossiers';
import { OriginalFold } from './OriginalFold';
import { SectionHeading, useColors } from './AppUI';
import { useApp } from '../context/AppContext';

export function PersonDossierOverview({person}:{person:Person}) {
  const c=useColors(),{fontScale}=useApp();
  const dossier=personDossier(person.id);
  if(!dossier) return null;
  return <View testID="person-dossier-overview" style={{marginTop:14}}>
    <SectionHeading title="人物简介" />
    <Text selectable style={{color:c.ink,fontSize:16*fontScale,lineHeight:28*fontScale}}>{dossier.profile}</Text>
  </View>;
}

export function PersonLifeTimeline({ person }: { person: Person }) {
  const c = useColors(), {fontScale} = useApp();
  const rows = personLifeTimeline(person);
  if (!rows.length) return null;
  const items = () => rows.map(({event,time,explicitlyListed,springWork}) => (
    <Link key={event.id} preserveProfile asChild href={{pathname:'/detail/[id]',params:{id:event.id,...(springWork?.node!==undefined?{node:String(springWork.node)}:{}),...(springWork?.section!==undefined?{section:String(springWork.section)}:{}),...(springWork?.paragraph!==undefined?{paragraph:String(springWork.paragraph)}:{})}}}>
      <Pressable testID={'person-life-event-'+event.id} style={StyleSheet.flatten([styles.timelineRow,{borderColor:c.line}])}>
        <View style={{width:9,height:9,borderRadius:5,backgroundColor:c.accent,marginTop:6,flexShrink:0}} />
        <View style={{flex:1,minWidth:0,gap:4}}>
          <Text style={{color:c.accent,fontSize:13*fontScale,lineHeight:20*fontScale}}>{time.dateLabel}</Text>
          <Text style={{color:c.ink,fontWeight:'700',fontSize:15*fontScale,lineHeight:23*fontScale}}>{event.title}</Text>
          {springWork?.text && <Text selectable style={{color:c.ink,fontSize:14*fontScale,lineHeight:23*fontScale}}>{springWork.date !== time.dateLabel ? springWork.date+' · ' : ''}{springWork.text}</Text>}
          {(time.confidence==='traditional'||time.confidence==='undetermined'||time.confidence==='approximate'||!explicitlyListed||(springWork&&!springWork.text)) &&
            <Text style={{color:c.muted,fontSize:12*fontScale,lineHeight:19*fontScale}}>{[time.confidence==='traditional'?'传说史事':time.confidence==='undetermined'?'纪年未定':time.confidence==='approximate'?'纪年约略':'',(!explicitlyListed||(springWork&&!springWork.text))?'相关背景':''].filter(Boolean).join(' · ')}</Text>}
        </View>
        <Text style={{color:c.accent,fontSize:18}} accessibilityElementsHidden>›</Text>
      </Pressable>
    </Link>
  ));
  return <View testID="person-life-timeline" style={{marginTop:12}}>
    <SectionHeading title="生平时间线" note={rows.length+' 件相关史事'} />
    <Text style={{color:c.muted,lineHeight:21*fontScale,fontSize:12*fontScale,marginBottom:7}}>按现有关联史事排序；事件日期不等于人物生卒年或亲身参与。</Text>
    <View style={{backgroundColor:c.paper,borderColor:c.line,borderWidth:1,borderRadius:14,paddingHorizontal:12}}>
      {items()}
    </View>
  </View>;
}

export function PersonReadSources({person}:{person:Person}) {
  const c=useColors(),{fontScale}=useApp();
  const {checked,sourceRows,chapterRows}=personReadingSources(person);
  const dossierRows=personDossierEvidenceRows(person.id,checked);
  if (!checked&&!sourceRows.length&&!chapterRows.length&&!dossierRows.length) return null;
  const chapterLink = (id:string,block?:number) => <Link href={{pathname:'/detail/[id]',params:{id,original:'1',...(block!==undefined?{block:String(block)}:{})}}} style={{color:c.accent,fontWeight:'600',paddingVertical:12,fontSize:14*fontScale}}>离线查看原典 ›</Link>;
  const titleStyle={color:c.ink,fontSize:15*fontScale,lineHeight:23*fontScale,fontWeight:'700' as const};
  const textStyle={color:c.muted,fontSize:13*fontScale,lineHeight:21*fontScale};
  return <View testID="person-reading-sources">
    <OriginalFold title="人物资料出处">
      {checked && <View testID="person-biography-evidence" style={[styles.source,{backgroundColor:c.paper}]}>
        <Text selectable style={titleStyle}>{checked.sourceTitle}</Text>
        {checked.sourceKind!=='embedded-shiji' && <Text selectable style={textStyle}>{checked.locator}</Text>}
        <Text selectable style={{...textStyle,color:c.ink}}>{checked.claim}</Text>
        {checked.quote && <Text selectable style={textStyle}>原文：{checked.quote}</Text>}
        {checked.chapterId && chapterLink(checked.chapterId,checked.blockSeq===undefined?undefined:checked.blockSeq-1)}
      </View>}
      {dossierRows.map((row,i)=><View key={'dossier-'+i} testID="person-dossier-source" style={[styles.source,{backgroundColor:c.paper}]}>
        <Text selectable style={titleStyle}>{row.title}</Text>
        <Text selectable style={textStyle}>{row.locator}</Text>
        {row.chapterId && chapterLink(row.chapterId,row.blockSeq===undefined?undefined:row.blockSeq-1)}
      </View>)}
      {sourceRows.map(row=><View key={row.id} style={[styles.source,{backgroundColor:c.paper}]}>
        <Text selectable style={titleStyle}>{row.title}</Text>
        {row.chapterId && chapterLink(row.chapterId)}
      </View>)}
      {!!chapterRows.length && <Text style={textStyle}>相关原典篇目（可对读人物与其历史背景）</Text>}
      {chapterRows.map(row=><View key={row.id} style={[styles.source,{backgroundColor:c.paper}]}>
        <Text selectable style={titleStyle}>{row.title}</Text>{chapterLink(row.chapterId)}
      </View>)}
    </OriginalFold>
  </View>;
}
const styles=StyleSheet.create({timelineRow:{minHeight:48,paddingVertical:12,flexDirection:'row',alignItems:'flex-start',gap:9,borderBottomWidth:StyleSheet.hairlineWidth},source:{padding:12,borderRadius:10,gap:4}});
