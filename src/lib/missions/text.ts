import type { Locale } from "@/i18n/locales";
import { CATALOG } from "./catalog";

type MissionText = { title: string; objective: string };

const EN: Record<string, MissionText> = {
  "derby-arlindo-fast": {
    title: "Express hill",
    objective: "Get down Mr. Arlindo's Hill in 40 seconds or less in Déco's cart. Crouch on the slopes and land straight to keep your speed.",
  },
  "derby-arlindo-gnome": {
    title: "Gnome without a scratch",
    objective: "Grab the golden gnome on Mr. Arlindo's Hill and reach the finish without a single crash.",
  },
  "derby-feira-pigeons": {
    title: "Neat flyover",
    objective: "On Market Day, fly over the pigeons in the square and bump into no more than one thing on the way.",
  },
  "derby-antena-loop": {
    title: "Loop without a tumble",
    objective: "Make it round the loop on Antenna Hill and reach the pitch without a crash. At the roadworks and manhole barriers, jump early.",
  },
  "derby-antena-show": {
    title: "Hilltop show",
    objective: "Score at least 12,000 show points on Antenna Hill. In the air, hold jump to strike a pose and let go before you land.",
  },
  "derby-arraia-fast": {
    title: "Festival express",
    objective: "Get down June Festival Night in 40 seconds or less in Bruno's cart. Land straight on the bleacher steps to keep your speed.",
  },
  "derby-arraia-landings": {
    title: "Picture-perfect landings",
    objective: "In Déco's cart, get down June Festival Night with one crooked landing at most and no crashes. Spin in the air until the outline turns green.",
  },
  "lab-finale-every-part": {
    title: "The full machine",
    objective: "In “The worst idea of all”, use all 5 parts in the box. The ball has to go through every one of them before it rings the bell.",
  },
  "lab-finale-two-parts": {
    title: "Less is more",
    objective: "Ring the bell in “The worst idea of all” using no more than 2 parts.",
  },
  "lab-pixel-two-ramps": {
    title: "Double ramp",
    objective: "Wake Pixel up using both ramps. The ball has to go through both of them.",
  },
  "lab-pixel-fast": {
    title: "Speedy alarm clock",
    objective: "Wake Pixel up fast: the ball has to ring the bell in 4.20 seconds or less.",
  },
  "lab-juice-fast": {
    title: "Express juice",
    objective: "Get the orange to the juicer in 1.80 seconds or less.",
  },
  "lab-juice-fan-and-ramp": {
    title: "Wind and slope",
    objective: "Make the juice using the fan and the ramp. The orange has to go through both of them.",
  },
  "lab-remote-three-parts": {
    title: "Full loop",
    objective: "Press the button on the remote using both conveyor belts and the ramp. The ball has to go through all three.",
  },
  "food-streak-eight": {
    title: "Eight in a row",
    objective: "Hit 8 classmates in a row. Missing, hitting a tray or getting hit by a pudding resets the streak.",
  },
  "food-spotless": {
    title: "Not a single stain",
    objective: "Make it to the bell without getting hit by a single pudding, with at least 5,000 points.",
  },
  "food-two-stars": {
    title: "Two-star recess",
    objective: "Make it to the bell with at least 9,500 points.",
  },
  "food-lunch-lady": {
    title: "Lunch lady never saw it",
    objective: "Make it to the bell without hitting the lunch lady, with at least 5,000 points.",
  },
  "food-right-on-time": {
    title: "Just in time",
    objective: "Hit 12 classmates just in time, once the ! of whoever is about to throw has turned red.",
  },
  "street-five-launches": {
    title: "Thrifty aim",
    objective: "Win all three rounds of Dead End Street using no more than 5 of the 7 objects.",
  },
  "street-two-at-once": {
    title: "Two at once",
    objective: "Knock down both targets in a round with a single launch.",
  },
  "street-three-stars": {
    title: "Three stars on the street",
    objective: "Win Dead End Street with at least 2,050 points. Every object left over is worth 250.",
  },
  "street-yard-chaos": {
    title: "Yard turned upside down",
    objective: "Move at least 7 of the 10 things in Mr. Arlindo's yard: tires, cans, the plank and the boxes.",
  },
  "street-domino-one-launch": {
    title: "One brick does it",
    objective: "In “Domino effect”, knock down the flamingo and the garage gnome with a single launch.",
  },
  "street-bath-plumber": {
    title: "Plumber on duty",
    objective: "In “Surprise shower”, soak all three gnomes using the rope, the bucket and the faucet.",
  },
  "street-path-three": {
    title: "Path cleared",
    objective: "In “Blocked path”, get the bowling ball to the golden gnome in no more than 3 launches.",
  },
  "street-giant-two": {
    title: "Giant Gnome down",
    objective: "In “The big mess”, knock down the Giant Gnome and the other two gnomes in no more than 2 launches.",
  },
  "recess-corridor-spotless": {
    title: "Scratch-free hallway",
    objective: "Get through the Forbidden hallway without taking a single hit from the monitors.",
  },
  "recess-yard-stickers": {
    title: "Complete album",
    objective: "Grab all 4 stickers in the Occupied schoolyard and reach the door to the principal's office. Some of them are way up high.",
  },
  "recess-yard-monitors": {
    title: "Schoolyard cleared",
    objective: "Take down all 9 monitors in the Occupied schoolyard, including the ones with whistles, before you reach the door.",
  },
  "recess-office-boss": {
    title: "No chance, Inspector",
    objective: "Beat the Silence Inspector taking no more than 3 hits on the whole Road to the office.",
  },
  "pajama-bedroom-few-pillows": {
    title: "Barely a mark",
    objective: "Win the war in the Bedroom taking no more than 4 pillow hits. Keep an eye on the “!”.",
  },
  "pajama-living-double-ko": {
    title: "Double knockout",
    objective: "In the Living room, land the final knockout on both opponents and finish standing.",
  },
  "pajama-living-full-energy": {
    title: "Energy to spare",
    objective: "Win in the Living room finishing with at least 7 energy points.",
  },
  "pajama-yard-lia": {
    title: "The fast one in the Backyard",
    objective: "Win in the Backyard playing as Déco. He runs fast, but takes a while to grab another pillow.",
  },
  "pajama-attic-nico": {
    title: "The thrower in the Attic",
    objective: "Win in the Attic playing as Bruno. He throws fast, but he's the slowest runner between the blanket forts.",
  },
  "lab-strike-every-part": {
    title: "Strike with everything",
    objective: "In “Strike!”, knock down the pins using the fan and both ramps. The ball has to go through all three.",
  },
  "lab-chain-every-part": {
    title: "Truly the everything machine",
    objective: "In “The everything machine”, press the button using all 4 parts in the box. The ball has to go through every one.",
  },
  "food-steady-hand": {
    title: "Steady hand",
    objective: "Make it to the bell with at least 5,000 points, missing no more than 8 throws.",
  },
  "street-grand-gadgets": {
    title: "Gadgets in action",
    objective: "In “The big mess”, knock down the Giant Gnome and the other gnomes while setting off at least 2 gadgets.",
  },
  "recess-corridor-dash": {
    title: "Lightning hallway",
    objective: "Get through the Forbidden hallway in 25 seconds or less, from the start to the end of the level.",
  },
  "recess-library-tiptoe": {
    title: "On tiptoe",
    objective: "Reach the end of the Guarded library knocking down at most 1 of the 8 monitors. Dodge the rest.",
  },
  "recess-office-express": {
    title: "Express to the office",
    objective: "Beat the Inspector of Silence in 60 seconds or less, counting from the start of the Road to the office.",
  },
  "pajama-bedroom-sharp": {
    title: "Pillow sharpshooter",
    objective: "Win the war in the Bedroom missing no more than 18 pillow throws.",
  },
  "talent-recess-silence": {
    title: "Quiet on set",
    objective: "In the Commercial Break Jingle, win at least one star without a single stray tap.",
  },
  "talent-signoff-hold": {
    title: "Hold that note",
    objective: "In Sign-Off, win at least one star letting go of no more than 5 long notes too early.",
  },
  "talent-street-streak": {
    title: "Between the beats",
    objective: "In Dead End Street (Theme), hit 200 notes in a row. Tap the note, not the beat.",
  },
  "talent-static-signal": {
    title: "Weak signal",
    objective: "In The Static Ballad, win at least one star missing no more than 3 notes, even when the signal fails.",
  },
  "bedtime-hallway-cuckoo": {
    title: "In time with the cuckoo",
    objective: "In the hallway, reach the stairs without a single board creaking outside the cuckoo's song.",
  },
  "bedtime-return-silent": {
    title: "Not a peep on the way back",
    objective: "On the way back, reach the bedroom without waking anyone and without a creak outside the cuckoo. Extra moves are fine.",
  },
};

export function missionText(mission: { key: string; version: number; title: string; objective: string }, locale: Locale): MissionText {
  if (locale === "pt-BR") return { title: mission.title, objective: mission.objective };
  const def = CATALOG.find((m) => m.key === mission.key);
  const text = EN[mission.key];
  if (!def || !text || def.version !== mission.version) return { title: mission.title, objective: mission.objective };
  return text;
}
