// Everything Kurt may want to change lives in this file.
export const CONFIG = {
  preview: true,                       // true: unlimited spins and a small "preview" note on the wheel
  email: 'team@ratedbykurt.com',
  codes: {Sleep: '', Recovery: ''},    // real discount codes from brands go here
};
const yt = 'https://www.youtube.com/', lib = 'https://openlibrary.org/search?q=';
// score: a number = Kurt's own score, null = "Testing now". buy: brand link, shown only once there is a score.
const p = (id, img, name, why, o = {}) => ({id, img, name, why, score: null, ...o});
export const POSITIONS = {video: yt + 'shorts/vFf70Ukj3hE', story: 'https://ratedbykurt.com/sleeping-positions-for-recovery.html', list: [
  p('back', 'pose-back', 'Back', 'Head, neck and spine stay in one line, so nothing gets twisted.', {score: 8}),
  p('side', 'pose-side', 'Side', 'Good with a pillow between your knees and your neck in line.', {score: 6}),
  p('fetal', 'pose-fetal', 'Tight fetal', 'Neck bent, back rounded, and your breathing stays shallow.', {score: 3}),
  p('twisted', 'pose-twisted', 'Twisted', 'Hips turn one way and shoulders the other, all night.', {score: 2}),
  p('stomach', 'pose-stomach', 'Stomach', 'Your neck stays turned to one side for hours.', {score: -3})]};
export const SHOPS = {
  Sleep: {bg: '#262D52', tx: '#F1EEFA', dp: '#3D4672', pc: '#CDD3E8', room: 'room-sleep', door: 'A dark, cool room and everything I test in it.', line: 'A room set up for real sleep: dark, cool and quiet. Swipe to see what I test in it.', look: true, items: [
    p('mouth', 'mouth', 'Mouth tape', 'Does it stay on, and does it come off gently in the morning?', {sent: true}),
    p('nose', 'nose', 'Nose tape', 'Does it stay on all night, and how does my skin look after?', {sent: true}),
    {id: 'positions', img: 'pose-back', name: 'Sleeping positions', why: 'Five ways to lie down, from 8/10 to −3/10. Which one are you?', open: 'positions', badge: '5 rated'},
    p('smask', 'smask', 'Sleep mask', 'Total dark, no pressure on the eyes, still on at 6 am?'),
    p('curtain', 'curtain', 'Blackout curtains', 'How dark does the room really get?')]},
  Library: {bg: '#F8EFD3', tx: '#5E4A10', dp: '#5E4A10', pc: '#EBDDB0', room: 'room-library', door: 'My videos, podcasts and books.', line: 'Read, listen and watch. Everything I would hand to a friend.', tabs: ['Videos', 'Podcasts', 'Books'], items: [
    {tab: 'Videos', img: 'v-sleep', cover: 1, name: 'Sleeping positions, rated', why: 'Five positions from worst to best for recovery.', url: POSITIONS.video, cta: 'Watch'},
    {tab: 'Videos', img: 'v-sleep-reset', cover: 1, name: 'The 7-day sleep reset', why: 'One rule, seven days.', url: yt + 'shorts/BwK6goEqgLM', cta: 'Watch'},
    {tab: 'Videos', img: 'v-midnight-tide', cover: 1, name: 'Cyclic sighing, one hour', why: 'A guided breathing session for the end of the day.', url: yt + 'watch?v=cL95-9mBraQ', cta: 'Watch'},
    {tab: 'Videos', img: 'v-midnight-tide', cover: 1, name: 'Box breathing, one hour', why: 'Slow counts and calm music.', url: yt + 'watch?v=nwsQdjazSBw', cta: 'Watch'},
    ...[['Huberman Lab', 'Neuroscience tools for sleep, focus and stress.', 'https://www.hubermanlab.com'], ['The Peter Attia Drive', 'Deep dives on living longer and better.', 'https://peterattiamd.com/podcast/'], ['FoundMyFitness', 'Rhonda Patrick, great on sauna and heat research.', 'https://www.foundmyfitness.com'], ['Music and Your Health', 'Speaking of Psychology, with neuropsychologist Daniel Levitin.', 'https://www.apa.org/news/podcasts/speaking-of-psychology/music-health']].map(([name, why, url]) => ({tab: 'Podcasts', spine: 1, name, why, url, cta: 'Listen'})),
    ...[['Protocols', 'Andrew Huberman'], ['Why We Sleep', 'Matthew Walker'], ['The Sleep Solution', 'W. Chris Winter', 'The+Sleep+Solution+Chris+Winter'], ['Breath', 'James Nestor'], ['The Oxygen Advantage', 'Patrick McKeown'], ['Music as Medicine', 'Daniel J. Levitin', 'I+Heard+There+Was+a+Secret+Chord+Daniel+Levitin'], ['Outlive', 'Peter Attia'], ['Spark', 'John J. Ratey', 'Spark+John+Ratey']].map(([name, why, q]) => ({tab: 'Books', spine: 1, name, why, url: lib + (q || (name + ' ' + why).replace(/ /g, '+')), cta: 'Find it'}))]},
  Recovery: {bg: '#FBEDE2', tx: '#7C3420', dp: '#7C3420', pc: '#F3D3BF', room: 'room-recovery', door: 'Heat, cold, light and compression.', line: 'Heat, cold, light and compression. New things land in the room as I test them.', items: [
    p('panel', 'panel', 'Red light panel', 'How it feels, how long a session takes and if I keep using it.'), p('plunge', 'plunge', 'Cold plunge', 'How cold, how long and how I feel an hour later.'), p('boots', 'boots', 'Compression boots', 'Fit, noise and how my legs feel after.'), p('gun', 'gun', 'Massage gun', 'Power, weight and how loud it is on the sofa.'), p('mask', 'mask', 'Red light mask', 'Comfort, fit and whether I still wear it after week two.')]},
  Sauna: {bg: '#F5E6D5', tx: '#5C3A24', dp: '#5C3A24', pc: '#E6CBAE', room: 'room-sauna', door: 'Barrel, infrared or tent. Come and warm up.', line: 'Barrel, infrared or tent, plus everything you wear and sit on.', items: [
    p('barrel', 'barrel', 'Barrel sauna', 'Wood smell, real steam and how evenly the heat spreads.'), p('cabin', 'cabin', 'Infrared cabin', 'Lower heat, longer sit. Does it feel like a sauna?'), p('tent', 'tent', 'Sauna tent', 'Set-up time, heat and what happens when it rains.'), p('hat', 'hat', 'Sauna hat', 'Looks funny. Does it make the heat easier to enjoy?'), p('towel', 'towel', 'Sauna towels', 'Soft, quick to dry and big enough to sit on.')]},
  Massage: {bg: '#E9EDDD', tx: '#45523A', dp: '#45523A', pc: '#D2DABF', room: 'room-massage', door: 'How do you want to feel?', line: 'How do you want to feel? Pick one and swipe.', tabs: ['Deep relax', 'Strong pressure', 'Light touch', 'For home'], items: [
    p('hotstone', 'stones', 'Hot stone massage', 'Warmth, pressure and how relaxed I feel on the way out.', {tab: 'Deep relax', visit: 1}), p('aroma', 'oil', 'Aroma oil massage', 'Scent, slip and how the skin feels the next morning.', {tab: 'Deep relax', visit: 1}), p('deep', 'towel', 'Deep tissue massage', 'How strong is strong, and how do I feel the next day?', {tab: 'Strong pressure', visit: 1}), p('thai', 'towel', 'Thai massage', 'Stretching, pressure and staying dressed the whole time.', {tab: 'Strong pressure', visit: 1}), p('lymph', 'oil', 'Lymphatic massage', 'Very light touch. What to expect in a first session.', {tab: 'Light touch', visit: 1}), p('stoneset', 'stones', 'Massage stone set', 'Does it hold the heat, and is it easy to clean?', {tab: 'For home'}), p('oilset', 'oil', 'Massage oil', 'Scent, slip and what it does to the sheets.', {tab: 'For home'}), p('gun', 'gun', 'Massage gun', 'Power, weight and how loud it is on the sofa.', {tab: 'For home'})]},
  'Travel Agency': {bg: '#DFEEEC', tx: '#1F4F55', dp: '#1F4F55', pc: '#C7DFDD', room: 'room-travel', door: 'Tell us what kind of break you need.', desk: true}};
export const TIPS = [['As dark as possible', 'Blackout curtains, closed all the way.'], ['18 °C, 65 °F', 'A cool, dark room. My score: 9/10.'], ['Same alarm, every day', 'Weekends too. My score: 9/10.'], ['Warm, low light', 'No white ceiling light in the evening.'], ['One more pillow', 'Side sleepers: put it between your knees.'], ['Phone stays away', 'Out of reach, so the bed is only for sleep.']];
export const TRIPS = [['Mountain spa', 'Views, fresh air, warm pools', 'post-alps'], ['German style', 'Big sauna world, quiet rules', 'post-forest'], ['By the sea', 'Salt air and long walks', 'post-sea'], ['Family', 'Pools the kids love too', 'post-sea'], ['For two', 'A slow weekend together', 'post-forest'], ['Day spa', 'In and out in one day', 'post-alps'], ['Not sure yet', 'Show me a bit of everything', 'post-forest']];
export const COUNTRIES = ['Austria', 'Switzerland', 'Italy', 'Germany', 'United States', 'United Kingdom', 'Australia', 'Japan'];
// {name, type: 'Mountain spa', country: 'Austria', score: 8, why: 'One honest sentence.', url: 'https://hotel…', img: 'post-alps'}
export const HOTELS = [];
