#!/usr/bin/env node
/**
 * Dumps new-story-image-prompts.json for coordinator art.
 * Keys are the exact public/ paths StoryReader loads (stories/storyN/pageM.webp).
 * Re-run after editing SCENES: node scripts/write-new-story-image-prompts.mjs
 */
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const STYLE =
  'Simple 640x480 children’s picture-book illustration, flat shapes, no text or letters, warm space colors. Cute green alien Zib with big eyes, a kid in a simple space suit, a small red ship, Chip the six-legged pet when in the scene.';

/** One concrete still per page, in story order. Coordinator generates matching WebPs. */
const SCENES = {
  8: [
    'Small red ship leaving rusty Mars, heading toward a huge striped gas giant with a storm belt.',
    'Cockpit view of black spinning cloud belts; Zib grins holding a glowing star map.',
    'Ship skimming a wind blast; kid at the stick, Zib pointing at a glowing track line.',
    'Thunder flash on the cockpit glass; Chip the six-legged pet hides in a crate.',
    'Zib calm at the controls, one hand on the kid’s shoulder, storm lightning outside.',
    'Green sparks lighting the dark clouds; both hands gripping steering sticks.',
    'Storm clouds splitting to show a bright stripe of clear sky like a runway.',
    'Ship drifting in a calm pocket of still air beside Jupiter’s bands.',
    'Ship landing on a quiet cloud deck; Zib and the kid looking out at the giant world.'
  ],
  9: [
    'Huge red oval storm like an eye on Jupiter filling the sky beside the tiny red ship.',
    'Zib pressing a cockpit switch; a scan grid flashing on the window glass.',
    'Kid pointing at the red spot; Zib explaining while the scan glows.',
    'Ship flying close to the red storm; wind slapping the hull.',
    'Chip hiding; Zib gently patting the pet’s shell.',
    'Scan showing a dusty ring; kid and Zib tracing a skip path on the map.',
    'Kid steering, Zib reading the map, ship slipping past the giant red eye.',
    'Both cheering in the cockpit after a close pass, the red storm behind them.',
    'Ship parked in a calm gap; the giant red eye still spinning in the distance.'
  ],
  10: [
    'Chip the six-legged pet getting sucked toward a vent as gold cloud puffs out.',
    'Zib yelling; kid grabbing a clip and a long strap in the cabin.',
    'Kid clipping a strap to a belt; Zib holding the kid’s hand near the hatch.',
    'Open hatch with gold Jupiter clouds drifting past the red ship.',
    'Chip floating on a puff of cloud, six legs kicking, strap flying toward him.',
    'Chip grabbing the strap; kid and Zib tugging the pet back through the hatch.',
    'Damp Chip being hugged by Zib inside the cabin.',
    'Kid talking to Chip; the pet sitting with the crew on a bench.',
    'Hatch shutting; Jupiter’s storm world fading behind the departing ship.'
  ],
  11: [
    'Saturn with bright ice rings like a wide glowing road; tiny red ship approaching.',
    'Zib pointing at the ring road; ice chunks floating past like little boats.',
    'Ship waiting as a big ice chunk floats by on the ring path.',
    'Ship speeding along the bright ring; ice sparkling like a road of light.',
    'Chip peeking from a seat; Zib reading map marks in the cockpit.',
    'Ship veering away from a lean ice chunk, staying on the ring road.',
    'Ring road bending; the ship leaning then sitting level again.',
    'Zib cheering at the glowing rings filling the windows.',
    'Ship parked beside a gold moon with Saturn’s rings glowing all around.',
    'Tired kid and glad Zib looking at the gold moon from the cockpit.'
  ],
  12: [
    'Red ship landing with a soft bump on a wide gold-dust plain under a gold moon.',
    'Zib and the kid putting on heat coats; Chip staying in the ship window.',
    'Zib pointing toward a distant ice beach; a fuel tank waiting far off.',
    'Two figures walking a trail; gold dust stuck to boots; thin far sun.',
    'Ice beach with a fuel tank that has a green seal and a tag.',
    'Zib reading the tag; both dragging the tank back along the gold dust.',
    'They rest on a flat rock on the long gold trail, tank beside them.',
    'Fueling the red ship; a gauge glowing and filling up.',
    'Kid and Zib high-fiving beside the fueled ship on the gold moon.',
    'Picnic beside the ship; gold moon shining, Saturn’s rings in the sky.'
  ],
  13: [
    'Night on the gold moon; ice rain pinging on the red ship’s hull.',
    'Dim cabin; a beam of ring-light sliding across the floor.',
    'Chip sitting in a pool of glow; kid and Zib watching like a dream.',
    'They look out the glass; ice specks sailing past like tiny stars.',
    'Zib reading a book page in the beam of ring light, proud.',
    'Kid watching proudly as Zib reads without help.',
    'Ice rain stopped; Saturn’s rings hanging peaceful in the dark sky.',
    'They plan the next jump at a small chart table; far ice worlds on the map.',
    'Zib in a heat coat, nodding; coats hanging by the hatch.',
    'They sleep in the cabin glow; gold moon still outside the window.'
  ],
  14: [
    'Pale sideways ice giant ahead; ship turning north toward it.',
    'Dark star-port station hanging in orbit with a short row of dock lights.',
    'Zib speaking into a radio; a kind dock worker waving yes from a window.',
    'Ship sliding into a berth; metal clamps shutting with a clank.',
    'People in warm suits waving; kids pointing at Chip the pet.',
    'Chip puffed up and chirping; Zib introducing the pet as crew.',
    'Hot meal and water at a small port table; safe lights, tired smiles.',
    'A girl named Star showing a storm chart; storms spinning the wrong way.',
    'Kid marking the chart; a calm belt highlighted for dawn.',
    'Zib writing in a logbook: friends, fuel, far star port.',
    'Sleeping in still bunks that do not shake; ship docked and quiet.'
  ],
  15: [
    'Dawn: a huge purple storm rising under the port, spinning the wrong way.',
    'Zib and the kid tugging stuck dock clamps; storm light flashing.',
    'Purple swirl under the station; dock lights blinking hard and fast.',
    'They hold Chip and the rails while the dock shakes.',
    'A burst hits; the floor tilts like a wave; crates sliding.',
    'Clamps popping free; ship drifting near the purple storm.',
    'Zib at the stick first; kid reading the chart; they dive under the swirl.',
    'Purple clouds rushing past the glass; kid squinting with one eye shut.',
    'Chip silent; the shaking getting less as they fly deeper.',
    'Burst into clear dark space; the port a tiny spark far behind.',
    'Kid and Zib grinning in the cockpit after the escape, stars ahead.'
  ],
  16: [
    'After the storm, Zib sits with a writing pad; kid sits close to help.',
    'Kid coaching Zib to start with a short word on the pad.',
    'Zib writing “Dear sister”; looking up because the next part is hard.',
    'Kid encouraging; Zib writing that they are safe and can read now.',
    'Chip stepping on the pad and leaving a funny smudge on the letter.',
    'They laugh; Zib keeps the smudge as a gift for a sister.',
    'Finished letter showing rings and a giant eye; kid called a friend.',
    'Zib reading the letter back; they fix a few wrong words together.',
    'A small beam shooting the letter toward a far green star.',
    'Zib looking at the green star, hoping the sister will wait.',
    'Proud kid watching Zib, a writer now, pad glowing softly.'
  ],
  17: [
    'Dark blue Neptune filling the sky; Zib in a helmet checking cabin seals; Chip on a magnet pad.',
    'Faint number-code signal on the glass; Zib writing seven pings in the log.',
    'Ship dropping under a shelf of cloud; dim cabin lit only by helmet lamps and the signal.',
    'Ship shaking but seals holding; Zib reading fuel and heat gauges out loud.',
    'Kid giving Chip a bit of bread; the pet making a small brave sound.',
    'Clouds splitting; a dark blue curve like an endless sea filling the window.',
    'Zib shaking a head at splashdown; they hunt the beacon from the sky instead.',
    'Ship in a slow circle; signal growing: seven pings, a gap, seven pings.',
    'A silver speck tumbling in the wind — the lost beacon, dark on one side.',
    'Zib clapping; they found it by decoding, not just following a map.',
    'A ship claw reaching out; metal clicking onto the tumbling beacon.',
    'Beacon captured; huge wild dark-blue sea rolling below the ship.'
  ],
  18: [
    'Beacon on a cabin pad, dented, a little green lamp still blinking; Zib with a helmet lamp.',
    'Small button under a flap; Zib about to press it, kid nodding.',
    'Beacon clicking; a thin mixed-language voice in short bursts of light.',
    'They write bursts on paper; some heart words, some they slide and tap.',
    'Message vision: old crews leaving a beacon so the next crew would not feel alone.',
    'Kid naming them the next crew; Chip sniffing the metal and sneezing.',
    'Last burst cut off; they still need one more word for the map home.',
    'Lamp going dim; kid swapping a spare cell from a kit; lamp returning.',
    'Clear burst: home star, green, follow the seven — enough to go on.',
    'Packing the beacon with care, like a gift that waited for readers.',
    'New green star drawn on the chart; Zib staring at it a long time.',
    'Zib saying softly that this is home sky, and now Zib can read the way.'
  ],
  19: [
    'A second signal: a ribbon of light waving like a hello from the deep wind.',
    'Three little round pale-blue ships hanging in a calm pocket of cloud.',
    'A small silver-suited pilot holding up a card: friends, trade, peace; Zib reading.',
    'Trade: bread and a spare lamp for a coil of warm glowing ribbon; Chip gets a tiny bell.',
    'Little pilots pointing at books, wanting to hear reading.',
    'Zib reading a short page out loud while the kid points to each word; pilots leaning in.',
    'Kid calling reading a gift; Zib saying that is why they came so far.',
    'They receive a chart of the last jump: a thin safe path between two storms.',
    'Copying the chart; waving; ribbon lights blinking seven times.',
    'Back in the cabin Chip runs in circles, the tiny bell chiming.',
    'Zib hanging the ribbon by the map and writing “friends in the deep” in the log.',
    'Red ship on the thin path; Neptune falling behind; a green home star ahead.'
  ],
  20: [
    'Chart showing a thin path between two black storms; crew strapped in; Chip wearing the little bell.',
    'Engines waking; dash lights turning from red to gold to green.',
    'Kid and Zib counting down together, hands on the jump switch.',
    'Glass filled with light streaks, ship like a needle pulling a ribbon of light.',
    'A problem light blinks; one engine lags; Zib calmly taps the right switch from a pad.',
    'Lag gone; they shoot back onto the path; kid letting out a long breath.',
    'Chip chiming once then hiding; kid scratching the pet’s shell.',
    'Streaks fading; a green star swelling bright as a lamp in the dark.',
    'Zib silent, looking at the star the way a hard word finally makes sense.',
    'Planets like beads around the star; Zib pointing at a blue-green world with white swirls — home.',
    'Kid feeling the long trip: crashed ship to a full path, pet, and map.',
    'Ship slowing; engines cooling; cabin smelling like hot dust and bread.',
    'Zib promising to read to a sister; kid grinning, proud, home planet growing in the window.'
  ],
  21: [
    'Landing in a wide garden of glass trees whose leaves chime; people in soft green coats glad at the ramp.',
    'A girl with Zib’s bright eyes running first; they bump heads in a happy Zib greeting.',
    'Zib pulling the kid forward to meet the sister: friend and teacher.',
    'Sister holding the smudged letter, pointing at Chip’s mark and laughing.',
    'Chip ringing the bell; garden kids ringing back with little sticks like rain on a hull.',
    'Under a glass tree Zib reads a whole page slow and clear; sister sitting close.',
    'Zib stuck on a word, sliding the sounds, asking the kid, then finishing; sister clapping.',
    'Port people gathering to see marks that stay — writing you can send.',
    'Kid showing a heart word, hand on chest; listeners nodding.',
    'Zib telling the whole trip with hands: red planet, rings, purple storm, dark sea, deep friends.',
    'Night in the garden; the home star still glowing at the edge of the sky; they are guests, not lost.',
    'Zib whispering “stay a bit”; the red ship resting among glass trees.',
    'Kid writing in the log: Home star. Garden. Letter delivered. The reader made it.'
  ],
  22: [
    'Last morning: the glass-tree garden filled with kids wanting a real story on the ship ramp.',
    'Kid and Zib sitting on the red ship’s ramp, Chip in the middle, about to begin.',
    'Story-in-story: a tiny lost red ship on a flat rock and a thin glowing star map.',
    'Kids leaning in as if they can see storms, a dark cave, a race, and a pet with a shell.',
    'Telling Jupiter’s eye, Saturn’s ice road, a gold moon, and ice rain that pings like music.',
    'Telling a letter with a smudge, a dark blue sea, a lost beacon, a last jump, a sister with a letter.',
    'A small kid in front asking to learn the first word; Zib beaming yes.',
    'Simple marks drawn in dust; Zib and a kid sounding them; the garden becoming a classroom.',
    'A grown-up taking thin printed pages into a wind-safe box.',
    'Zib standing on the ramp, proud, saying the real fuel is reading and teaching.',
    'Kid’s face warm; a sky full of words waiting; kids around the ramp.',
    'Chip ringing the bell; the whole garden ringing back like a happy ship.',
    'Looking up at more maps and beacons in the sky, promising not to forget this morning.',
    'Zib taking the kid’s hand; the red ship lighting up under the home star for the next unread page.'
  ]
};

const prompts = {};
for (const [num, scenes] of Object.entries(SCENES)) {
  scenes.forEach((scene, i) => {
    const file = `stories/story${num}/page${i + 1}.webp`;
    prompts[file] = `${STYLE} Scene: ${scene}`;
  });
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'new-story-image-prompts.json');
writeFileSync(out, JSON.stringify(prompts, null, 2) + '\n');
console.log(`Wrote ${Object.keys(prompts).length} prompts to ${out}`);
