// Everything Kurt may want to change lives in this file.
export const CONFIG = {
  preview: true,   // true: small "preview" note under the wheel prizes
  email: 'team@ratedbykurt.com',
  codes: {Sleep: '', Recovery: ''},    // real discount codes from brands go here
};
// The secret door. The word is stored as a fingerprint, so nobody can read it here. More than one can be valid at the same time.
export const WORDS = ['308d54316ed2827d2173e154d140b02bbed2da2db7689ab5861a0cc4a66fdfe6'];
// The vote behind the door. A new question needs a new id, then everybody can vote again.
export const VOTE = {id: '1', q: 'What should I test next?', list: [
  {id: 'mask', img: 'p-mask', name: 'Red light mask', why: 'Ten minutes on the sofa, glowing.'},
  {id: 'blanket', img: 'p-blanket', name: 'Infrared sauna blanket', why: 'A sauna you can fold away.'},
  {id: 'boots', img: 'p-boots', name: 'Compression boots', why: 'Legs up after a long day.'},
  {id: 'acumat', img: 'p-acumat', name: 'Acupressure mat', why: 'Lying on thousands of tiny points.'}]};
const yt = 'https://www.youtube.com/', pod = 'https://embed.podcasts.apple.com/us/podcast/id', lib = 'https://openlibrary.org/search?q=';
// score: a number = Kurt's own score, null = "Testing now". More to fill in per product, all optional:
// {brand: 'Brand', model: 'Model', price: '$49', photo: 'img/file.webp', own: 1} -- what is missing stays empty on the card.
// own: 1 = Kurt's own photo or the brand's own product photo. Without it the photo is an example (Unsplash, free to use) and the card says so.
// buy: brand link, shown only once there is a score.
const p = (id, img, name, why, o = {}) => ({id, img, name, why, score: null, photo: `img/p-${id}.webp`, ...o});
export const POSITIONS = {video: 'vFf70Ukj3hE', story: 'https://ratedbykurt.com/sleeping-positions-for-recovery.html', list: [
  p('back', 'pose-back', 'Back', 'Head, neck and spine stay in one line, so nothing gets twisted.', {score: 8}),
  p('side', 'pose-side', 'Side', 'Good with a pillow between your knees and your neck in line.', {score: 6}),
  p('fetal', 'pose-fetal', 'Tight fetal', 'Neck bent, back rounded, and your breathing stays shallow.', {score: 3}),
  p('twisted', 'pose-twisted', 'Twisted', 'Hips turn one way and shoulders the other, all night.', {score: 2}),
  p('stomach', 'pose-stomach', 'Stomach', 'Your neck stays turned to one side for hours.', {score: -3})]};
// podcast episodes to pick from: [id after "?i=" in the Apple link, title, guest, minutes]
export const EPISODES = {
  1545953110: [['1000712555835', 'The science of perfecting your sleep', '', 41], ['1000754813128', 'Sauna and heat', '', 44], ['1000800010920', 'Cold and heat', 'with Dr. Susanna Søberg', 39], ['1000736564663', 'Breathing', 'with Dr. Jack Feldman', 50], ['1000722923679', 'Light, sleep and mood', 'with Dr. Samer Hattar', 35]],
  1400828889: [['1000700542507', 'Overcoming insomnia', '', 125], ['1000803531131', 'Cold therapy, pros and cons', '', 69], ['1000677298693', 'Red light therapy, a short look', '', 15], ['1000808615878', 'Magnesium', '', 69]],
  705934263: [['1000788620883', 'Why does music move us?', 'with Robert Zatorre', 50], ['1000669120752', 'The power of music', 'with Renée Fleming and Aniruddh Patel', 39], ['1000775923563', 'Rethinking sleep', 'with Philip Gehrman', 31], ['1000680800451', 'Dreams and sleepwalking', 'with Antonio Zadra', 42]]};
export const SHOPS = {
  Sleep: {bg: '#262D52', tx: '#F1EEFA', dp: '#3D4672', pc: '#CDD3E8', room: 'room-sleep', door: 'A dark, cool room and everything I test in it.', line: 'A room set up for real sleep: dark, cool and quiet. Swipe to see what I test in it.', look: 'Look around the room', items: [
    p('mouth', 'mouth', 'Mouth tape', 'Does it stay on, and does it come off gently in the morning?', {sent: true, brand: 'JAWLINER', model: 'Mouth Tapes, 30 pack', own: 1}),
    p('nose', 'nose', 'Nose tape', 'Does it stay on all night, and how does my skin look after?', {sent: true, brand: 'JAWLINER', model: 'Nasal Strips Pro, 30 pack', own: 1}),
    {id: 'positions', img: 'pose-back', photo: 'img/p-positions.webp', own: 1, name: 'Sleeping positions', why: 'Five ways to lie down, from 8/10 to −3/10. Which one are you?', open: 'positions', badge: '5 rated'},
    p('smask', 'smask', 'Sleep mask', 'Total dark, no pressure on the eyes, still on at 6 am?'),
    p('curtain', 'curtain', 'Blackout curtains', 'How dark does the room really get?'),
    p('sunrise', 'sunrise', 'Sunrise alarm', 'Light first, sound later. Is it a kinder way to wake up?'), p('band', 'bandphones', 'Sleep headphones', 'Soft enough for side sleepers? Still charged at 3 am?'), p('weighted', 'weighted', 'Weighted blanket', 'Calm or just hot and heavy?'), p('knee', 'kneepillow', 'Knee pillow', 'Does it stay between my knees all night?'), p('noise', 'noise', 'White noise machine', 'Does it hide the street, or become the noise?')]},
  Library: {bg: '#F8EFD3', tx: '#5E4A10', dp: '#5E4A10', pc: '#EBDDB0', room: 'room-library', door: 'My videos, podcasts and books.', line: 'Read, listen and watch. Everything I would hand to a friend.', look: 'Sit down and listen', tabs: ['Videos', 'Podcasts', 'Books'], items: [
    // long videos only: v = the id in the YouTube link
    {tab: 'Videos', img: 'v-midnight-tide', cover: 1, id: 'v-box', name: 'Box breathing', why: 'One hour of slow counts and calm music, from Midnight Tide.', v: 'nwsQdjazSBw', cta: 'Watch'},
    {tab: 'Videos', img: 'v-midnight-tide', cover: 1, id: 'v-sigh', name: '10/10 sleep music', why: 'One hour to slow your breathing at the end of the day.', v: 'cL95-9mBraQ', cta: 'Watch'},
    ...[['Huberman Lab', 'Neuroscience tools for sleep, focus and stress.', '1545953110'], ['The Peter Attia Drive', 'Deep dives on living longer and better.', '1400828889'], ['Speaking of Psychology', 'Researchers on music, sleep and the mind.', '705934263']].map(([name, why, id]) => ({tab: 'Podcasts', art: 'c-' + id, id: 'p-' + id, name, why, cast: pod + id, cta: 'Listen'})),
    ...[['Protocols', 'Andrew Huberman', 'protocols'], ['Why We Sleep', 'Matthew Walker', 'why-we-sleep'], ['The Sleep Solution', 'W. Chris Winter', 'sleep-solution', 'The+Sleep+Solution+Chris+Winter'], ['Breath', 'James Nestor', 'breath'], ['The Oxygen Advantage', 'Patrick McKeown', 'oxygen'], ['Music as Medicine', 'Daniel J. Levitin', 'music', 'I+Heard+There+Was+a+Secret+Chord+Daniel+Levitin'], ['Outlive', 'Peter Attia', 'outlive'], ['Spark', 'John J. Ratey', 'spark', 'Spark+John+Ratey']].map(([name, why, art, q]) => ({tab: 'Books', art: 'b-' + art, name, why, url: lib + (q || (name + ' ' + why).replace(/ /g, '+')), cta: 'Find it'}))]},
  Recovery: {bg: '#FBEDE2', tx: '#7C3420', dp: '#7C3420', pc: '#F3D3BF', room: 'room-recovery', door: 'Heat, cold, light and compression.', line: 'Heat, cold, light and compression. New things land in the room as I test them.', items: [
    p('panel', 'panel', 'Red light panel', 'How it feels, how long a session takes and if I keep using it.'), p('plunge', 'plunge', 'Cold plunge', 'How cold, how long and how I feel an hour later.'), p('boots', 'boots', 'Compression boots', 'Fit, noise and how my legs feel after.'), p('gun', 'gun', 'Massage gun', 'Power, weight and how loud it is on the sofa.'), p('mask', 'mask', 'Red light mask', 'Comfort, fit and whether I still wear it after week two.'),
    p('blanket', 'blanket', 'Infrared sauna blanket', 'Sweaty in a good way? And how do you clean it?'), p('roller', 'roller', 'Foam roller', 'How much pressure, and do I really use it every week?'), p('acumat', 'acumat', 'Acupressure mat', 'The first minute hurts. What about minute ten?'), p('plate', 'plate', 'Vibration plate', 'Noise, space and how my legs feel after.'), p('iceroll', 'iceroll', 'Ice roller', 'How long does it stay cold, and does it wake me up?')]},
  Sauna: {bg: '#F5E6D5', tx: '#5C3A24', dp: '#5C3A24', pc: '#E6CBAE', room: 'room-sauna', door: 'Barrel, infrared or tent. Come and warm up.', line: 'Barrel, infrared or tent, plus everything you wear and sit on.', items: [
    p('barrel', 'barrel', 'Barrel sauna', 'Wood smell, real steam and how evenly the heat spreads.'), p('cabin', 'cabin', 'Infrared cabin', 'Lower heat, longer sit. Does it feel like a sauna?'), p('tent', 'tent', 'Sauna tent', 'Set-up time, heat and what happens when it rains.'), p('hat', 'hat', 'Sauna hat', 'Looks funny. Does it make the heat easier to enjoy?'), p('towel', 'towel', 'Sauna towels', 'Soft, quick to dry and big enough to sit on.'),
    p('boxers', 'boxers', 'Cooling boxers', 'Cold packs where men want them most. Do they last a full round?'), p('aufguss', 'aufguss', 'Aufguss oils', 'Birch, citrus or mint. Which one fills the room and which one is too much?'), p('bucket', 'bucket', 'Bucket and ladle', 'Does it leak, and does the handle stay cool?'), p('sandtimer', 'sandtimer', 'Sand timer', 'Fifteen minutes without a phone. Easy to read in the steam?'), p('thermo', 'thermo', 'Heat and humidity meter', 'Does it match a second meter?'), p('whisk', 'whisk', 'Birch whisk', 'The smell, the leaves everywhere and how it feels.')]},
  Massage: {bg: '#E9EDDD', tx: '#45523A', dp: '#45523A', pc: '#D2DABF', room: 'room-massage', door: 'Treatments I try, and tools for home.', line: '', tabs: ['Products', 'Massage types'], items: [
    p('hotstone', 'stones', 'Hot stone massage', 'Warmth, pressure and how relaxed I feel on the way out.', {visit: 1}), p('brazil', 'lymph', 'Brazilian lymphatic drainage', 'Firm, fast strokes. How does it feel, and what do I notice after?', {visit: 1}), p('headspa', 'headspa', 'Head spa', 'Warm water, scalp massage and how sleepy I get.', {visit: 1}), p('deep', 'towel', 'Deep tissue massage', 'How strong is strong, and how do I feel the next day?', {visit: 1}), p('thai', 'towel', 'Thai massage', 'Stretching, pressure and staying dressed the whole time.', {visit: 1}), p('aroma', 'oil', 'Aroma oil massage', 'Scent, slip and how the skin feels the next morning.', {visit: 1}),
    p('guasha', 'guasha', 'Gua sha and roller', 'Does it feel good, and do I keep doing it?'), p('scalp', 'scalp', 'Scalp massager', 'Goosebumps in the first second?'), p('cups', 'cups', 'Cupping set', 'Easy to use alone? How long do the marks stay?'), p('stoneset', 'stones', 'Massage stone set', 'Does it hold the heat, and is it easy to clean?'), p('oilset', 'oil', 'Massage oil', 'Scent, slip and what it does to the sheets.'), p('gun', 'gun', 'Massage gun', 'Power, weight and how loud it is on the sofa.')].map(i => ({...i, tab: i.visit ? 'Massage types' : 'Products'}))},
  'Travel Agency': {bg: '#DFEEEC', tx: '#1F4F55', dp: '#1F4F55', pc: '#C7DFDD', room: 'room-travel', door: 'Tell us what kind of break you need.', desk: true}};
// what you read when you walk up to something in the Sleep room
export const TIPS = {curtain: ['As dark as possible', 'Blackout curtains, closed all the way.'], temp: ['18 °C, 65 °F', 'A cool, dark room. My score: 9/10.'], clock: ['Same alarm, every day', 'Weekends too. My score: 9/10.'], lamp: ['Warm, low light', 'No white ceiling light in the evening.'], pillow: ['One more pillow', 'Side sleepers: put it between your knees.'], phone: ['Phone stays away', 'Out of reach, so the bed is only for sleep.']};
// Travel desk: [name, small line, example photo]. Photos: Unsplash, free to use.
const shot = id => `https://images.unsplash.com/photo-${id}?w=480&h=320&fit=crop&q=70&auto=format`;
export const TRIPS = [['Spa escape', 'Mountains, sea and hot springs', shot('1797397974988-b324f8279462')], ['German style', 'All naked. Swimwear stays outside', shot('1786799901347-e45b3e2d64ea')], ['Family', 'Pools the kids love too', shot('1498747946579-bde604cb8f44')], ['Massage', 'One good table, one good hour', shot('1600334089648-b0d9d3028eb2')], ['Longevity club', 'High-tech recovery, often with doctors', shot('1712161321522-c24f686e4ace')]];
// example photos for the places, by their img name
export const SCENES = {'post-alps': TRIPS[0][2], 'post-sea': TRIPS[2][2], 'post-forest': 'img/p-plunge.webp', panel: TRIPS[4][2], lymph: 'img/p-brazil.webp', stones: 'img/p-thai.webp'};
export const COUNTRIES = ['Austria', 'Switzerland', 'Italy', 'Germany', 'United Kingdom', 'United States', 'Australia', 'Japan', 'Thailand'];
// Places. score: null until Kurt has been there and scored it. Facts come from the places' own pages.
export const HOTELS = [
  {name: 'Aqua Dome', town: 'Längenfeld', country: 'Austria', type: ['Spa escape'], why: 'Thermal pools with the Ötztal mountains all around.', url: 'https://www.aqua-dome.at/en/', img: 'post-alps'},
  {name: '7132 Therme', town: 'Vals', country: 'Switzerland', type: ['Spa escape'], why: 'A quiet thermal bath in a small mountain village.', url: 'https://7132.com/en/therme/visitors', img: 'post-alps'},
  {name: 'QC Terme Bagni Vecchi', town: 'Bormio', country: 'Italy', type: ['Spa escape'], why: 'Old thermal baths in the Italian Alps.', url: 'https://www.qcterme.com/destinations/bormio/qc-spa-bagni-vecchi', img: 'post-alps'},
  {name: 'Therme Erding', town: 'Erding', country: 'Germany', type: ['German style'], why: 'A huge sauna world. That part is textile-free and from 16 years.', url: 'https://www.therme-erding.de/en/therme-sauna/vital-sauna/sauna-world', img: 'post-forest'},
  {name: 'THE WELL', town: 'Frankfurt', country: 'Germany', type: ['Longevity club'], why: 'Check-ups with doctors, plus gym, sauna, cold plunge, red light and oxygen in one club.', url: 'https://www.thewell.club/en', img: 'panel'},
  {name: 'Posthotel Achenkirch', town: 'Achenkirch', country: 'Austria', type: ['Longevity club', 'Spa escape'], why: 'A mountain hotel with cryo and red light.', url: 'https://www.posthotel.at/en/longevity/cryo-red-light', img: 'panel'},
  {name: 'Tombolo Talasso', town: 'Tuscan coast', country: 'Italy', type: ['Spa escape'], why: 'A resort steps from the beach, with sea water pools.', url: 'https://chgroup.eu/en/tombolo/thalassotherapy', img: 'post-sea'},
  {name: 'Peninsula Hot Springs', town: 'Mornington Peninsula', country: 'Australia', type: ['Family', 'Spa escape'], why: 'Outdoor hot springs with a part made for families.', url: 'https://www.peninsulahotsprings.com/visitor-experiences/families-and-groups', img: 'post-sea'},
  {name: 'Thermae Bath Spa', town: 'Bath', country: 'United Kingdom', type: ['Spa escape'], why: 'Warm water on a rooftop, with the old city below.', url: 'https://www.thermaebathspa.com/', img: 'post-forest'},
  {name: 'Lymphatic by Adriane', town: 'London', country: 'United Kingdom', type: ['Massage'], why: 'Brazilian lymphatic drainage in a small studio. Women only.', url: 'https://www.fresha.com/a/lymphatic-by-adriane-london-50-rochester-row-b5q6f14e', img: 'lymph'},
  {name: 'Hakone Yuryo', town: 'Hakone', country: 'Japan', type: ['Spa escape'], why: 'A day onsen in the countryside, with private baths.', url: 'https://hakoneyuryo.jp/english', img: 'post-forest'},
  {name: 'Canyon Ranch Lenox', town: 'Massachusetts', country: 'United States', type: ['Spa escape'], why: 'A wellness resort for a few slow days.', url: 'https://www.canyonranch.com/lenox/overview', img: 'post-forest'},
  {name: 'Glenwood Hot Springs', town: 'Colorado', country: 'United States', type: ['Family', 'Spa escape'], why: 'A big hot springs pool with water slides and a splash zone for kids.', url: 'https://hotspringspool.com/pool/pool-amenities', img: 'post-alps'},
  {name: 'Wat Pho massage school', town: 'Bangkok', country: 'Thailand', type: ['Massage'], why: 'Thai massage at the temple where it is taught.', url: 'https://watpho.com/en/massage-school', img: 'stones'}];
