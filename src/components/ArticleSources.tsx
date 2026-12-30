import { AppLink as Link } from '../navigation';
import { Text, View } from 'react-native';
import { type Event } from '../data/shiji';
import { auditedArticleCitations } from '../data/articleCitations';
import { articleAuditFor, readerSourceTitle, type AuditSource } from '../data/contentAudit';
import { claimLabels, labelMeaning, readerClaimNote, sourceReadingTarget } from '../data/credibility';
import { useApp } from '../context/AppContext';
import { OriginalFold } from './OriginalFold';
import { useColors } from './AppUI';
import { EvidenceDetails } from './EvidenceDetails';

export function ArticleSources({ event }: { event: Event }) {
  const c = useColors();
  const {fontScale}=useApp();
  const citations = auditedArticleCitations(event);
  const audit = articleAuditFor(event.id);
  const excluded = citations.filter(row=>row.citationAudit?.disposition==='insufficient'&&!row.citationAudit.retainPriorEvidence);
  const primary = citations.filter(row=>!excluded.includes(row));
  // Additional consulted sources live in the claim sidecar; include them in
  // the visible count rather than falsely claiming an article has zero sources.
  const sourceCount=new Set([...primary.map(row=>row.url),...(audit?.claims??[]).filter(claim=>claim.disposition!=='insufficient').flatMap(claim=>claim.sources.map(source=>source.url))].map(url=>decodeURI(new URL(url).href))).size;
  if (!citations.length && !audit?.claims.length) return null;
  return <OriginalFold title={'本文依据 · ' + sourceCount + ' 项'}>
    {!!audit?.claims.length && <OriginalFold title="关键结论与依据">
      <Text style={{color:c.muted,fontSize:13*fontScale,lineHeight:21*fontScale}}>标识说明每条结论所依据的材料性质与限度，并不代表全文均已证实。</Text>
      {audit.claims.map(claim => <View key={claim.id} testID="article-audit-claim" style={{backgroundColor:c.paper,padding:14,borderRadius:11,gap:6}}>
        <Text testID="claim-credibility-label" style={{color:c.accent,fontWeight:'700',lineHeight:21*fontScale,fontSize:13*fontScale}}>{claimLabels(event.id,claim).join(' · ')}</Text>
        <Text style={{color:c.ink,fontWeight:'700',lineHeight:23*fontScale,fontSize:15*fontScale}}>{claim.claim}</Text>
        {claim.disposition!=='verified'&&<Text style={{color:c.muted,lineHeight:21*fontScale,fontSize:13*fontScale}}>{readerClaimNote(event.id,claim)}</Text>}
        {claim.disposition==='verified'&&<Text style={{color:c.muted,lineHeight:21*fontScale,fontSize:13*fontScale}}>{labelMeaning[claimLabels(event.id,claim)[0]]}</Text>}
        {claim.sources.map((source,i)=><ClaimSource key={source.url+':'+i} source={source}/>)}
      </View>)}
    </OriginalFold>}
    {primary.map((citation) => (
      <View key={citation.url} style={{ backgroundColor: c.paper, padding: 14, borderRadius: 11, gap: 5 }}>
        <EvidenceDetails evidence={citation.evidence} />
        {citation.chapterId && <Link href={{ pathname: '/detail/[id]', params: { id: citation.chapterId, original: '1' } }} style={{ color: c.accent, paddingVertical: 12, fontWeight: '600' }}>离线查看原典　›</Link>}
      </View>
    ))}
    {!!excluded.length && <OriginalFold title={'其他资料辨析 · '+excluded.length+' 项'}>
      {excluded.map(citation=><View key={citation.url} style={{backgroundColor:c.paper,padding:14,borderRadius:11,gap:5}}><EvidenceDetails evidence={citation.evidence}/></View>)}
    </OriginalFold>}
  </OriginalFold>;
}

export function ClaimSource({source}:{source:AuditSource}) {
  const c=useColors();
  const {fontScale}=useApp();
  const target=sourceReadingTarget(source);
  return <View testID="audit-claim-source" style={{gap:4,borderTopWidth:1,borderColor:c.line,paddingTop:5}}>
    <Text selectable style={{color:c.muted,lineHeight:21*fontScale,fontSize:13*fontScale}}>{readerSourceTitle(source.title)} · {source.locator}</Text>
    {source.quote&&<Text selectable style={{color:c.muted,lineHeight:21*fontScale,fontSize:13*fontScale}}>原文：{source.quote}</Text>}
    {target&&<Link href={{pathname:'/detail/[id]',params:target}} style={{color:c.accent,paddingVertical:12,fontWeight:'600'}}>离线查看原典　›</Link>}
  </View>;
}
