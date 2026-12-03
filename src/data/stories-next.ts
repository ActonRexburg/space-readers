/**
 * Campaign books 8–22: the next missions after Mars.
 *
 * Difficulty ramps from blends → vowel teams → r-controlled →
 * multisyllable. Page length grows from ~2–3 sentences to ~5–7.
 * Kids are struggling 8–9 year olds: keep it decodable and fun.
 * Image slots use stories/storyN/pageM.webp (coordinator art in
 * public/stories/story8–22). Prompts are in new-story-image-prompts.json.
 * StoryReader still hides a missing webp so a future gap is not a broken icon.
 */

import type { Story, StoryParagraph } from '../types';
import { createParagraph, withPageImages } from './storyPages';

function pages(storyNumber: number, texts: string[]): StoryParagraph[] {
  return withPageImages(
    storyNumber,
    texts.map((text, index) =>
      createParagraph(text, `story-${storyNumber}-p${index + 1}`)
    )
  );
}

function extractStoryPatterns(paragraphs: StoryParagraph[]): string[] {
  const patterns = new Set<string>();
  for (const para of paragraphs) {
    for (const word of para.words) {
      for (const pattern of word.phonicsPatterns) {
        patterns.add(pattern);
      }
    }
  }
  return Array.from(patterns);
}

function makeStory(
  spec: Omit<Story, 'paragraphs' | 'phonicsPatterns'> & {
    storyNumber: number;
    texts: string[];
  }
): Story {
  const paragraphs = pages(spec.storyNumber, spec.texts);
  return {
    id: spec.id,
    title: spec.title,
    paragraphs,
    phonicsPatterns: extractStoryPatterns(paragraphs),
    targetWords: spec.targetWords,
    sightWords: spec.sightWords,
    difficultyLevel: spec.difficultyLevel,
    missionId: spec.missionId,
    storyContext: spec.storyContext
  };
}

// Mission 4 Jupiter — blends (st, bl, cl, tr, gr, pl). ~2–3 sentences, 9 pages.
const story8 = makeStory({
  storyNumber: 8,
  id: 'story-8-storm-belt',
  title: 'The Storm Belt',
  difficultyLevel: 3,
  missionId: 'mission-4',
  targetWords: ['storm', 'belt', 'black', 'grand', 'track', 'blast', 'clap', 'grip', 'drift'],
  sightWords: ['we', 'the', 'to', 'a', 'and', 'said', 'do', 'not', 'was'],
  storyContext: 'Fly with Zib through the storms of Jupiter.',
  texts: [
    'We left the red planet. The ship set a path to the big storm world.',
    'Black clouds spun in a grand belt. Zib held the map and grinned.',
    '"Stay on the track," I said. We slid past a blast of wind.',
    'A clap of thunder hit the glass. Chip hid in a crate.',
    '"Do not fret," Zib said. "We can still press on."',
    'Green sparks lit the dark. We gripped the sticks and steered.',
    'The storm split. A clear path showed like a stripe.',
    'We drifted to a still spot. The ship was safe at last.',
    '"The giant world is grand," Zib said. "Let us land and rest."'
  ]
});

const story9 = makeStory({
  storyNumber: 9,
  id: 'story-9-giants-eye',
  title: "The Giant's Eye",
  difficultyLevel: 3,
  missionId: 'mission-4',
  targetWords: ['giant', 'spot', 'spin', 'flash', 'glass', 'scan', 'plan', 'glad'],
  sightWords: ['the', 'we', 'to', 'a', 'said', 'what', 'is', 'that', 'of'],
  storyContext: 'Scan the giant red spot with Zib.',
  texts: [
    'A huge red spot spun on the giant world. It looked like a big eye.',
    'Zib pressed a switch. A scan flashed on the glass.',
    '"What is that spot?" I said. "It is a storm that will not stop."',
    'We flew close, but not too close. Wind slapped the ship.',
    'Chip chirped and hid. Zib gave Chip a pat.',
    'The scan showed a ring of dust. We made a plan to skip it.',
    'I held the stick. Zib read the map. We slipped past the eye.',
    '"That was a close trip!" I said. Zib was glad we did not crash.',
    'We parked in a calm gap. The giant eye spun on and on.'
  ]
});

const story10 = makeStory({
  storyNumber: 10,
  id: 'story-10-chip-clouds',
  title: 'Chip in the Clouds',
  difficultyLevel: 3,
  missionId: 'mission-4',
  targetWords: ['cloud', 'clip', 'grab', 'trap', 'plant', 'drift', 'glad', 'crew'],
  sightWords: ['the', 'a', 'to', 'we', 'said', 'was', 'of', 'you', 'are'],
  storyContext: 'Chip the pet drifts into the Jupiter clouds.',
  texts: [
    'Chip ran to a vent. A puff of cloud sucked Chip out!',
    '"Chip!" Zib yelled. We grabbed a clip and a long strap.',
    'I clipped the strap to my belt. Zib held my hand.',
    'We stepped to the hatch. Gold clouds drifted past the ship.',
    'Chip floated on a puff, six legs kicking. "Stay still, Chip!"',
    'I tossed the strap. Chip grabbed it. We tugged Chip back in.',
    'Chip was damp but glad. Zib hugged the small pet.',
    '"You are part of this crew," I said. "Do not drift off."',
    'We shut the hatch. The storm world faded as we set off.'
  ]
});

// Mission 5 Saturn — vowel teams ee, ea, ai, ay, oa. ~2–4 sentences, 10 pages.
const story11 = makeStory({
  storyNumber: 11,
  id: 'story-11-ring-road',
  title: 'Ring Road',
  difficultyLevel: 3,
  missionId: 'mission-5',
  targetWords: ['ring', 'road', 'need', 'keep', 'sail', 'wait', 'boat', 'float'],
  sightWords: ['the', 'we', 'to', 'a', 'said', 'of', 'our', 'was'],
  storyContext: 'Sail the ice rings of Saturn with Zib.',
  texts: [
    'Next we reached a world with bright rings. They looked like a wide road in the sky.',
    'Zib said we need to keep to the ring road. Ice chunks sailed past like little boats.',
    '"Wait for a gap," I said. We let a big chunk float by.',
    'Then we sped down the ring. The ice made a soft peek of light.',
    'Chip peeked from a seat. Zib read each mark on the map.',
    'A lean chunk came too near. We veered and kept the ship safe.',
    'The ring road bent. We felt the ship lean, then sit still.',
    '"We did it!" Zib said. "The rings are a treat."',
    'We parked by a gold moon. The rings glowed all around us.',
    'I was tired but glad. Tomorrow we will see that gold moon up close.'
  ]
});

const story12 = makeStory({
  storyNumber: 12,
  id: 'story-12-gold-moon',
  title: 'The Gold Moon',
  difficultyLevel: 4,
  missionId: 'mission-5',
  targetWords: ['gold', 'moon', 'team', 'beach', 'plain', 'trail', 'coat', 'heat'],
  sightWords: ['the', 'we', 'to', 'a', 'said', 'of', 'was', 'have'],
  storyContext: 'Land on a gold moon and hunt for fuel.',
  texts: [
    'The gold moon had a wide plain. We set the ship down with a soft bump.',
    'Zib put on a heat coat. I did the same. Chip stayed in the ship.',
    '"We need more fuel," Zib said. "A team left a tank by the beach of ice."',
    'We took a trail. Gold dust stuck to our boots. The sun felt far and thin.',
    'At the ice beach we saw a tank. It had a green seal and a tag.',
    'Zib read the tag. "This fuel is for us!" We dragged the tank back.',
    'The trail felt long. We had to rest on a flat rock.',
    'Then we filled the ship. The gauge went up, up, up.',
    '"Now we can keep going," I said. Zib gave me a high five.',
    'We sat and ate. The gold moon shone. It felt like a treat after the rings.'
  ]
});

const story13 = makeStory({
  storyNumber: 13,
  id: 'story-13-ice-light',
  title: 'Ice and Light',
  difficultyLevel: 4,
  missionId: 'mission-5',
  targetWords: ['ice', 'light', 'beam', 'glow', 'rain', 'sail', 'dream', 'peace'],
  sightWords: ['the', 'we', 'to', 'a', 'said', 'of', 'was', 'there'],
  storyContext: 'Watch ice rain and light beams on Saturn.',
  texts: [
    'That night ice rain fell. Each drop made a small ping on the ship.',
    'Zib dimmed the lamps. A beam of ring light slid across the floor.',
    '"It looks like a dream," I said. Chip sat in the glow and chirped.',
    'We went to the glass. Ice specks sailed past like tiny stars.',
    'Zib tried to read a page in the beam. "I can still see the words!"',
    'I was proud. Zib did not need me to say each word now.',
    'Then the rain stopped. The rings hung in peace.',
    'We made a plan for the next jump. Far ice worlds still wait.',
    '"Will it be cold?" Zib said. "Yes, but we have coats and heat."',
    'We slept in the glow. In the morning the gold moon was still there.'
  ]
});

// Mission 6 Uranus — r-controlled ar, or, er, ir, ur. ~3–4 sentences, 11 pages.
const story14 = makeStory({
  storyNumber: 14,
  id: 'story-14-star-port',
  title: 'Far Star Port',
  difficultyLevel: 4,
  missionId: 'mission-6',
  targetWords: ['star', 'port', 'far', 'dark', 'turn', 'first', 'north', 'storm'],
  sightWords: ['the', 'we', 'to', 'a', 'said', 'of', 'was', 'there', 'were'],
  storyContext: 'Dock at a far star port on the ice giant.',
  texts: [
    'We turned north to a far ice giant. The world was pale and still.',
    'A dark star port hung in orbit. Lights marked the dock in a short row.',
    'Zib spoke first. "Can we park here?" A kind voice said yes.',
    'We slid into a berth. The clamps shut with a firm clank.',
    'Men and kids in warm suits waved. They had not seen a pet like Chip.',
    'Chip puffed up and chirped. Zib told them Chip was part of the crew.',
    'We got water and a hot meal. The port felt safe after the long trip.',
    'A girl named Star showed us a chart. "Storms spin the wrong way here."',
    'I marked the chart. We would start at dawn and keep to the calm belt.',
    'Zib wrote in a log. "Far star port. Friends. Fuel. We can go on."',
    'We slept in bunks that did not shake. For once the ship sat still.'
  ]
});

const story15 = makeStory({
  storyNumber: 15,
  id: 'story-15-purple-storm',
  title: 'The Purple Storm',
  difficultyLevel: 4,
  missionId: 'mission-6',
  targetWords: ['purple', 'storm', 'turn', 'swirl', 'hard', 'first', 'hurt', 'under'],
  sightWords: ['the', 'we', 'to', 'a', 'said', 'of', 'was', 'could', 'should'],
  storyContext: 'Ride out a purple storm that spins the wrong way.',
  texts: [
    'At dawn a purple storm rose. It turned the wrong way, just like the chart.',
    'We should have left, but the clamps stuck. Zib tugged. I tugged. No luck.',
    'The storm swirled under the port. Lights blinked hard and fast.',
    '"Hold on!" the kind voice said. We held Chip and the rails.',
    'A burst hit the dock. For a short time the floor felt like a wave.',
    'Then the clamps popped. We were free, but the storm was still near.',
    'Zib took the stick first. I read the chart. We dove under the swirl.',
    'Purple clouds rushed past. It hurt to watch, so I shut one eye.',
    'Chip did not chirp. The ship shook, then the shake got less.',
    'We burst into clear dark. The port was a small spark far back.',
    '"We did not crash," I said. Zib grinned. "Readers are hard to stop."'
  ]
});

const story16 = makeStory({
  storyNumber: 16,
  id: 'story-16-zibs-letter',
  title: "Zib's Letter",
  difficultyLevel: 4,
  missionId: 'mission-6',
  targetWords: ['letter', 'after', 'better', 'sister', 'short', 'word', 'turn', 'start'],
  sightWords: ['the', 'I', 'to', 'a', 'said', 'of', 'was', 'have', 'because', 'friend'],
  storyContext: 'Help Zib write a letter home after the storm.',
  texts: [
    'After the storm Zib sat with a pad. "I want to send a letter home."',
    'I sat by Zib. "Start with a short word. Then make it better."',
    'Zib wrote, "Dear sister." Then Zib looked at me because the next part was hard.',
    '"Tell her we are safe," I said. "Tell her you can read now."',
    'Zib wrote each word with care. Chip stepped on the pad and left a smudge.',
    'We laughed. Zib kept the smudge. "That is Chip. She will like that."',
    'The letter said we saw rings and a giant eye. It said I was a friend.',
    'Zib read it back. A few words were wrong. We fixed them together.',
    'Then Zib sent the letter on a small beam. It shot toward a far green star.',
    '"Will she get it?" Zib said. "Yes. Light is fast, and she will wait."',
    'I felt proud. Zib did not just read. Zib could write for home too.'
  ]
});

// Mission 7 Neptune — multisyllable, longer pages. ~4–5 sentences, 12 pages.
const story17 = makeStory({
  storyNumber: 17,
  id: 'story-17-dark-blue-sea',
  title: 'Dark Blue Sea',
  difficultyLevel: 5,
  missionId: 'mission-7',
  targetWords: ['planet', 'helmet', 'cabin', 'signal', 'number', 'under', 'seven', 'magnet'],
  sightWords: ['the', 'we', 'to', 'a', 'said', 'of', 'was', 'there', 'were', 'because'],
  storyContext: 'Dive toward the dark blue seas of Neptune.',
  texts: [
    'The last ice giant was a dark blue sea in the sky. Winds ran faster here than on any planet we had seen. Zib put on a helmet and checked the cabin seals. Chip sat on a magnet pad so the bumps would not toss him.',
    'A faint signal blinked on the glass. It was a number code from a lost beacon. "Seven pings, then a gap," I said. Zib wrote the number in the log so we would not forget.',
    'We dropped under a shelf of cloud. The cabin grew dim. Only the helmet lamps and the signal kept us from feeling lost.',
    'The ship shook, but the seals held. Zib read the gauges out loud. Fuel was fine. Heat was fine. We still had a long way down.',
    'Chip made a small sound. I gave him a bit of bread. Even a pet can help a crew feel brave.',
    'Then the clouds split. A dark blue curve filled the glass. It did not look like land. It looked like a sea that never ended.',
    '"We cannot splash down," Zib said. "There is no hard ground." We would hunt the beacon from the sky.',
    'I set a slow circle. The signal grew. Seven pings. Gap. Seven pings. We were close.',
    'A silver speck hung in the wind. That was the beacon, tumbling and dark on one side.',
    'Zib clapped. "We found it because we kept reading the code." I felt the same. The map was not enough. We had to decode it.',
    'We matched speed with the speck. A claw from the ship reached out. Metal clicked on metal.',
    'The beacon was ours. The dark blue sea rolled on below, huge and wild and beautiful.'
  ]
});

const story18 = makeStory({
  storyNumber: 18,
  id: 'story-18-lost-beacon',
  title: 'The Lost Beacon',
  difficultyLevel: 5,
  missionId: 'mission-7',
  targetWords: ['beacon', 'message', 'helmet', 'button', 'little', 'problem', 'after', 'finish'],
  sightWords: ['the', 'we', 'to', 'a', 'said', 'of', 'was', 'could', 'would', 'people'],
  storyContext: 'Open the lost beacon and read its message.',
  texts: [
    'Back in the cabin we set the beacon on a pad. It was dented, but a little green lamp still blinked. Zib put on the helmet lamp so we could see the fine print.',
    'A small button sat under a flap. "If I press it, it might talk," Zib said. I nodded. We had come this far.',
    'The beacon clicked. A thin voice spoke in short bursts. It was not Zib talk and not quite Earth talk. It was a mix.',
    'We wrote each burst. Then we sounded the words. Some were heart words we just knew. Some we had to slide and tap.',
    'The message said people had passed this planet long ago. They left the beacon so the next crew would not feel alone.',
    '"We are the next crew," I said. Zib wiped the glass with a sleeve. Chip sniffed the metal and sneezed.',
    'There was a problem. The last burst was cut off. We needed one more word to finish the map home.',
    'Zib tried again. The lamp went dim. I swapped a cell from our kit. The lamp came back.',
    'This time the burst was clear. "Home star. Green. Follow the seven." That was enough.',
    'We packed the beacon with care. It had waited in the wind for a reader. Now it had two.',
    'I added the new line to our chart. A green star sat far past the ice. Zib stared at it a long time.',
    '"That is my sky," Zib said softly. "I can go home, and I can read the way."'
  ]
});

const story19 = makeStory({
  storyNumber: 19,
  id: 'story-19-friends-deep',
  title: 'Friends in the Deep',
  difficultyLevel: 5,
  missionId: 'mission-7',
  targetWords: ['friends', 'deep', 'signal', 'little', 'ribbon', 'together', 'finish', 'planet'],
  sightWords: ['the', 'we', 'to', 'a', 'said', 'of', 'was', 'were', 'their', 'because'],
  storyContext: 'Meet a small crew who live in Neptune\'s deep wind.',
  texts: [
    'Before we left, a second signal rose from the deep. It was not the beacon. It was a ribbon of light, waving like a hello.',
    'We steered closer. Three little ships hung in a calm pocket. Their hulls were round and pale blue.',
    'A hatch opened. A small pilot in a silver suit held up a card with words. Zib read them. "Friends. Trade. Peace."',
    'We traded bread and a spare lamp for a coil of warm ribbon. Chip got a tiny bell that chimed when he ran.',
    'The little pilots could not speak much Earth talk. They pointed at our books. They wanted to hear us read.',
    'So we did. Zib read a short page out loud while I pointed to each word. The pilots leaned in, still and bright-eyed.',
    '"Reading is a gift we can share," I said. Zib added, "That is why we came so far."',
    'They gave us a chart of the last jump. It showed a thin safe path between two storms.',
    'We copied it with care. Then we waved. Their ribbon lights blinked seven times, just like the beacon.',
    'Back in our cabin the bell chimed. Chip ran in circles. For a moment the deep did not feel cold.',
    'Zib hung the ribbon by the map. "Friends in the deep," Zib wrote in the log. "We will not forget."',
    'We set the ship on the thin path. The last ice giant fell behind us. Home was next.'
  ]
});

// Mission 8 Home — longest pages, mixed advanced. ~5–7 sentences, 13–14 pages.
const story20 = makeStory({
  storyNumber: 20,
  id: 'story-20-last-jump',
  title: 'The Last Jump',
  difficultyLevel: 5,
  missionId: 'mission-8',
  targetWords: ['jump', 'between', 'ribbon', 'engine', 'number', 'problem', 'finish', 'together'],
  sightWords: ['the', 'we', 'to', 'a', 'said', 'of', 'was', 'could', 'would', 'through'],
  storyContext: 'Make the last jump between two storms toward Zib\'s home.',
  texts: [
    'The chart from our new friends showed a thin path between two black storms. We would have one chance to jump through. Zib read the numbers three times. I read them too. Chip wore the little bell and sat still, as if he knew this jump mattered.',
    'We strapped in. The engines woke with a low hum. Lights on the dash turned from red to gold, then to green.',
    '"Count with me," I said. Zib counted. I counted. We hit the jump together.',
    'The glass filled with streaks. It felt like the ship was a needle pulling a ribbon of light. For a few breaths we could not see the storms at all.',
    'Then a bump. A problem light blinked. One engine lagged. Zib did not panic. Zib read the fix on the pad and tapped the right switch.',
    'The lag stopped. We shot back onto the path. I let out a long breath I had been holding.',
    'Chip chimed once, then hid his head. I scratched his shell. "Almost there, little crew."',
    'The streaks faded. A green star swelled in the glass, bright as a lamp in a dark room.',
    'Zib did not speak. Zib just looked, the way you look when a hard word finally makes sense.',
    'Planets hung around the star like beads. One of them was blue-green with white swirls. Zib pointed. "Home."',
    'I felt a pinch in my chest. We had started with a crashed ship and a friend who could not read. Now we had a map, a pet, and a path all the way here.',
    'We slowed. The last jump was done. The engines cooled. The cabin smelled like hot dust and bread.',
    '"When we land," Zib said, "I will read to my sister. I will show her every word you taught me." I grinned. "She will be proud. I am proud too."'
  ]
});

const story21 = makeStory({
  storyNumber: 21,
  id: 'story-21-home-star',
  title: 'Home Star',
  difficultyLevel: 5,
  missionId: 'mission-8',
  targetWords: ['sister', 'garden', 'welcome', 'letter', 'people', 'together', 'remember', 'teacher'],
  sightWords: ['the', 'we', 'to', 'a', 'said', 'of', 'was', 'were', 'because', 'friend', 'people'],
  storyContext: 'Land at Zib\'s home star and meet Zib\'s sister.',
  texts: [
    'We landed in a wide garden of glass trees. The leaves chimed when the wind ran through them. People in soft green coats came to the ramp. They did not look scared. They looked glad.',
    'A girl ran first. She had the same bright eyes as Zib. "Sister!" Zib yelled, and they bumped heads the way Zibs do.',
    'Zib pulled me forward. "This is my friend. This is my teacher." I felt tall and small at the same time.',
    'She held up the letter we had sent, smudge and all. She had kept it. She pointed at Chip\'s mark and laughed.',
    'Chip rang his bell and the kids of the garden rang back with little sticks. It sounded like rain on a ship hull.',
    'We sat under a glass tree. Zib opened a book from our cabin. The sister sat close. Zib read a whole page, slow and clear.',
    'When Zib got stuck, Zib did not hide it. Zib slid the sounds, then asked me, then finished the word. The sister clapped.',
    'People from the port gathered. They had color-talk and sound-talk, but they wanted the marks too. Marks that stay. Marks you can send.',
    'I showed them a heart word. "We just know this one," I said. They nodded, because every language has words you keep in your chest.',
    'Zib told the whole trip: the red planet, the rings, the purple storm, the dark blue sea, the friends in the deep. The sister hung on each line.',
    'Night came, but the home star still glowed at the edge of the sky. We were not lost. We were guests.',
    'Zib whispered, "Will you stay a bit?" I said yes. The ship could rest. So could we.',
    'Before sleep I wrote in the log. "Home star. Garden. Letter delivered. The reader made it." That felt like the best sentence I had ever written.'
  ]
});

const story22 = makeStory({
  storyNumber: 22,
  id: 'story-22-readers-sky',
  title: 'Readers of the Sky',
  difficultyLevel: 5,
  missionId: 'mission-8',
  targetWords: ['readers', 'galaxy', 'remember', 'together', 'teacher', 'beacon', 'message', 'adventure'],
  sightWords: ['the', 'we', 'to', 'a', 'said', 'of', 'was', 'were', 'because', 'friend', 'people', 'could'],
  storyContext: 'Zib and the crew become readers of the sky.',
  texts: [
    'On the last morning the garden filled with kids. They wanted a story. Not a short one. A real one, with a start, a middle, and a finish they could keep.',
    'Zib looked at me. I looked at Zib. We sat on the ramp of our red ship, Chip in the middle, and we began.',
    'We told how a lost ship sat on a flat rock. How a thin map lit up. How a mug became M-U-G, and a fish became a word that made Zib shout.',
    'We told about a dark cave and a race and a pet with a shell. We told about the red planet and a flag in the dust. The kids leaned in as if they could see the storms.',
    'We told about Jupiter\'s eye, Saturn\'s road of ice, a gold moon, and ice rain that pinged like music. We told about a far star port and a purple storm that turned the wrong way.',
    'We told about a letter with a smudge, a dark blue sea, a lost beacon, and friends who traded a ribbon of light. We told about the last jump, and a green star, and a sister who kept a letter.',
    'When we finished, no one spoke for a bit. Then a small kid in the front said, "Teach me the first word." Zib beamed. "We can do that."',
    'I wrote simple marks in the dust. Zib sounded them. The kid sounded them. Around us, more kids tried. The garden became a classroom under the home star.',
    'A grown-up asked if we would leave a copy of our books. We would. We printed pages on thin sheets they could keep in a box, safe from wind.',
    'Zib stood on the ramp and said, "I came to Earth with no words. My friend did not give up. Now I can read, and I can teach. That is the real fuel."',
    'I felt my face get hot. I had only been a kid with a ship and a job. But that is how readers are made. One word, then the next, then a sky full of them.',
    'Chip rang the bell as if to vote yes. The kids rang back. For a second the whole garden sounded like a happy ship.',
    'We will fly again. There are more maps, more beacons, more friends who need a word. But we will not forget this morning.',
    'Zib took my hand. "Ready, teacher?" I squeezed back. "Ready, reader." The red ship lit. The home star shone. And the next adventure was already waiting in the first unread page.'
  ]
});

export const NEXT_STORIES: Story[] = [
  story8,
  story9,
  story10,
  story11,
  story12,
  story13,
  story14,
  story15,
  story16,
  story17,
  story18,
  story19,
  story20,
  story21,
  story22
];
