// Local demo only. Never pass a real project or credentials.
import {initializeTestEnvironment, assertFails, assertSucceeds} from '@firebase/rules-unit-testing';
import {doc, setDoc, getDoc, getDocs, deleteDoc, serverTimestamp, collection, getAggregateFromServer, average, where, query} from 'firebase/firestore';
import {readFileSync} from 'node:fs';
const env = await initializeTestEnvironment({projectId:'demo-rbk',firestore:{
 host:'127.0.0.1',port:8765,rules:readFileSync(new URL('firestore.rules',import.meta.url),'utf8')}});
try {
 await env.clearFirestore();
 const guest = name => env.authenticatedContext(name,{firebase:{sign_in_provider:'anonymous'}}).firestore();
 const a=guest('alice'), b=guest('bob'), reader=env.unauthenticatedContext().firestore();
 const admin=env.authenticatedContext('owner',{moderator:true,email_verified:true,firebase:{sign_in_provider:'password'}}).firestore();
 const wish={t:'A good night',c:2,at:serverTimestamp()}, inbox='inbox/alice_0', board='public/wishes';
 const score={i:'hat',v:8,at:serverTimestamp()}, key='scores/hat_alice';
 await assertSucceeds(setDoc(doc(a,key),score));
 await assertSucceeds(setDoc(doc(a,key),{...score,v:-3}));
 await assertFails(setDoc(doc(b,key),score));
 await assertFails(setDoc(doc(a,key),{...score,v:11}));
 await assertFails(setDoc(doc(a,key),{...score,email:'not allowed'}));
 await assertSucceeds(getAggregateFromServer(query(collection(reader,'scores'),where('i','==','hat')),{a:average('v')}));
 await assertSucceeds(setDoc(doc(a,inbox),wish));
 await assertFails(setDoc(doc(a,inbox),wish));
 await assertFails(setDoc(doc(a,'inbox/alice_1'),{...wish,t:'x'.repeat(91)}));
 await assertFails(getDoc(doc(b,inbox)));
 await assertFails(getDocs(collection(reader,'inbox')));
 await assertFails(deleteDoc(doc(b,inbox)));
 await assertSucceeds(getDocs(collection(admin,'inbox')));
 await assertFails(setDoc(doc(a,board),{l:[]}));
 await assertSucceeds(setDoc(doc(admin,board),{l:[{k:'alice_0',t:wish.t,c:2}]}));
 await assertSucceeds(getDoc(doc(reader,board)));
 await assertSucceeds(deleteDoc(doc(admin,inbox)));
 await assertSucceeds(setDoc(doc(a,inbox),{...wish,x:true}));
 await assertSucceeds(deleteDoc(doc(a,inbox)));
 const ordinary=env.authenticatedContext('ordinary',{email_verified:true,firebase:{sign_in_provider:'password'}}).firestore();
 const unverified=env.authenticatedContext('unverified',{moderator:true,email_verified:false,firebase:{sign_in_provider:'password'}}).firestore();
 for (const user of [ordinary,unverified,a]) {
   await assertFails(getDocs(collection(user,'inbox')));
   await assertFails(setDoc(doc(user,board),{l:[]}));
 }
 await assertFails(setDoc(doc(reader,key),score));
 await assertFails(setDoc(doc(a,key),{...score,v:2.5}));
 await assertFails(setDoc(doc(a,'inbox/alice_2'),{...wish,c:6}));
 await assertFails(setDoc(doc(a,'inbox/alice_3'),{...wish,email:'private'}));
 await assertFails(setDoc(doc(a,'inbox/alice_10'),wish));
 await assertFails(setDoc(doc(admin,board),{l:[],email:'private'}));
 await assertFails(deleteDoc(doc(admin,board)));
 await assertFails(setDoc(doc(admin,board),{l:Array(61).fill('x')}));
 await assertFails(setDoc(doc(ordinary,'scores/hat_ordinary'),score));
 await assertFails(setDoc(doc(ordinary,'inbox/ordinary_0'),wish));
 await assertSucceeds(setDoc(doc(admin,board),{l:[]}));
 console.log('36 checks passed');
} finally { await env.cleanup(); }
