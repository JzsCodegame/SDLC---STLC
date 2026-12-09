import {renderLatestClass} from './class-catalog.js';renderLatestClass();
window.addEventListener('academy-topic-ready',event=>{
 const {topic,concept}=event.detail;if(!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(concept||''))return;const section=document.querySelector('#topic-lesson');if(!section)return;section.replaceChildren();
 const title=document.createElement('h3');title.textContent=topic+' learning path';const description=document.createElement('p');description.textContent='Start with the Lesson overview, explore the Concepts, then review the 25 matching questions before taking the quiz.';
 const overview=document.createElement('a');overview.href='topic-lessons.html?view=lesson&topic='+encodeURIComponent(topic);overview.textContent='1 · Read the Lesson overview →';
 const concepts=document.createElement('a');concepts.href='topic-lessons.html?view=concept&returnTopic='+encodeURIComponent(topic)+'#'+concept;concepts.textContent='2 · Explore '+topic+' Concepts →';concepts.style.display='block';section.append(title,description,overview,concepts);
});
