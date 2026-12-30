import { Pressable,Text,View } from 'react-native';
import { AppLink as Link } from '../navigation';
import { findLibraryItem } from '../data/shiji';
import { knowledgePathFor,relationLabel,claimReadingTarget,type KnowledgeLink } from '../data/knowledgePathIndex';
import { readingLinks } from '../data/readingRoutes';
import { useApp } from '../context/AppContext';
import { useColors } from './AppUI';
import { OriginalFold } from './OriginalFold';
import { articleAuditFor, auditCaution, readerSourceTitle } from '../data/contentAudit';

function PathCard({currentId,link}:{currentId:string;link:KnowledgeLink}) {
 const c=useColors(),{fontScale}=useApp(),target=findLibraryItem(link.eventId);
 if(target?.type!=='event')return null;
 const ref=link.claimRefs.find(r=>r.eventId===link.eventId),reading=ref?claimReadingTarget(ref):undefined;
 const causal=link.relation==='cause'||link.relation==='consequence';
 const claims=link.claimRefs.flatMap(r=>articleAuditFor(r.eventId)?.claims.filter(claim=>claim.id===r.claimId)??[]);
 const caution=claims.map(claim=>auditCaution(claim.disposition)).find(Boolean);
 const source=claims.find(claim=>claim.sources.length)?.sources[0];
 return <Link asChild href={{pathname:'/detail/[id]',params:reading??{id:target.id}}}>
  <Pressable testID="knowledge-path-link" style={{backgroundColor:c.paperAlt,borderRadius:11,borderWidth:1,borderColor:causal?c.accent+'66':c.line,padding:12,gap:5,minHeight:56}}>
   <Text style={{color:causal?c.accent:c.green,fontWeight:'700',fontSize:12*fontScale,lineHeight:19*fontScale}}>{relationLabel(currentId,link)} · {target.date}</Text>
   <Text style={{color:c.ink,fontWeight:'700',fontSize:15*fontScale,lineHeight:23*fontScale,flexShrink:1}}>{target.title}　›</Text>
   <Text style={{color:c.muted,fontSize:13*fontScale,lineHeight:21*fontScale}}>{link.note}</Text>
   {source&&<Text style={{color:c.muted,fontSize:12*fontScale,lineHeight:19*fontScale}}>{caution??'史料依据'} · {readerSourceTitle(source.title)} · {source.locator}</Text>}
  </Pressable>
 </Link>;
}
export function KnowledgePath({id}:{id:string}) {
 const c=useColors(),{fontScale}=useApp(),current=findLibraryItem(id),path={major:knowledgePathFor(id)?.major,links:readingLinks(id)};
 if(!path?.links.length||current?.type!=='event')return null;
 const backgrounds=path.links.filter(link=>link.relation==='background');
 const causes=path.links.filter(link=>link.relation==='cause');
 const after=path.links.filter(link=>link.relation==='consequence');
 const context=path.links.filter(link=>link.relation==='context'||link.relation==='sequence');
 const arrow=()=> <Text testID="knowledge-causal-arrow" accessibilityLabel="有证据支持的因果方向" style={{textAlign:'center',fontSize:20*fontScale,lineHeight:26*fontScale,color:c.accent}}>↓</Text>;
 return <View testID={'knowledge-path-'+id} style={{maxWidth:'100%'}}>
  <OriginalFold title={path.major||path.links.length>1?'事件脉络 · '+path.links.length+' 条':'相关重大节点'} fontScale={fontScale}>
   <View style={{gap:8}}>
    {backgrounds.map(link=><PathCard key={link.eventId} currentId={id} link={link}/>)}
    {!!causes.length&&<View style={{gap:8,borderTopWidth:backgrounds.length?1:0,borderColor:c.line,paddingTop:backgrounds.length?8:0}}>
      {causes.map(link=><PathCard key={link.eventId} currentId={id} link={link}/>)}
      {arrow()}
    </View>}
    <View testID="knowledge-path-current" style={{backgroundColor:c.greenSoft,borderRadius:12,padding:12,gap:4}}>
     <Text style={{color:c.green,fontWeight:'700',fontSize:12*fontScale,lineHeight:19*fontScale}}>当前篇 · {current.date}</Text>
     <Text style={{color:c.ink,fontWeight:'700',fontSize:16*fontScale,lineHeight:24*fontScale}}>{current.title}</Text>
    </View>
    {!!after.length&&arrow()}
    {after.map(link=><PathCard key={link.eventId} currentId={id} link={link}/>)}
    {!!context.length&&<View style={{gap:8}}>
      <Text style={{color:c.muted,fontSize:12*fontScale,lineHeight:20*fontScale}}>{path.major?'相关与前后史事 · 不等同直接因果':'沿重大节点理解本篇所处阶段'}</Text>
      {context.map(link=><PathCard key={link.eventId} currentId={id} link={link}/>)}
    </View>}
   </View>
  </OriginalFold>
 </View>;
}
