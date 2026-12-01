import {buildTopicMap,questionFingerprint,topicBankFingerprint} from './quiz-bank.js';
export async function loadCoveredBank({fetcher=fetch,base=import.meta.url}={}){
 const read=async url=>{const response=await fetcher(url,{cache:'no-store',signal:AbortSignal.timeout(10000)});if(!response.ok)throw Error('Source unavailable');const text=await response.text();if(text.length>2000000)throw Error('Source too large');return JSON.parse(text);};
 const [mapping,concepts,framework]=await Promise.all(['foundation-question-map.json','lesson-concepts.json','framework-questions.json'].map(file=>read(new URL(file,base).href)));
 const allowed=new Set(concepts.map(c=>c.id));const known=new Map(mapping.topics.flatMap(t=>t.questions.map(q=>[q.fingerprint,q.primaryConcept])));
 for(const source of ['https://jzscodegame.github.io/SDLC---STLC/questions.json',new URL('questions.json',base).href]){
  try{const bank=await read(source);if(!Array.isArray(bank)||bank.length>1000)throw Error('Invalid bank');for(const topic of ['Playwright','Cypress'])if(!bank.some(q=>q.topic===topic))bank.push(...framework.filter(q=>q.topic===topic));const topics=buildTopicMap(bank);if(topics.size!==19)throw Error('Expected19topics');const links=new Map(),ids=new Map();for(const [topic,items]of topics){if(items.length!==25)throw Error('Expected25questions');ids.set(topic,await topicBankFingerprint(topic,items));for(const q of items){const fingerprint=await questionFingerprint(q),concept=q.conceptId||known.get(fingerprint);if(!allowed.has(concept))throw Error('Question lacks covered lesson');links.set(fingerprint,{id:'q-'+fingerprint,concept});q.__studyId=fingerprint;}}return{bank,topics,links,ids,source,saved:source!== 'https://jzscodegame.github.io/SDLC---STLC/questions.json'};}catch{}
 }
 throw Error('No fully covered question bank is available.');
}
