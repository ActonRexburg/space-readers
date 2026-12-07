/**
 * Sequel campaign: 15 premade books after Mars, star-map with 8 planets,
 * missing page art hides instead of breaking, longer late pages still
 * readable on Chromebook and phone.
 */
import { readFileSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';
import { STORIES } from '../src/data/stories';
import { NEXT_STORIES } from '../src/data/stories-next';
import { MISSIONS, getMissionMap } from '../src/data/missions';

const ORIGINAL_IDS = [
  'story-1-lost-ship',
  'story-2-star-map',
  'story-3-zib-words',
  'story-4-dark-cave',
  'story-5-space-race',
  'story-6-alien-pet',
  'story-7-red-planet'
];

const NEXT_IDS = NEXT_STORIES.map((s) => s.id);

const ALL_PLANETS = [
  'earth',
  'moon',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'home'
];

function wordCount(text: string): number {
  return (text.match(/[A-Za-z']+/g) || []).length;
}

async function seedPlayer(
  page: Page,
  extraProgress: Record<string, unknown> = {}
) {
  await page.addInitScript((progress) => {
    const now = Date.now();
    localStorage.setItem(
      'space_readers_profiles',
      JSON.stringify([
        {
          id: 'qa-a',
          name: 'Kid1',
          avatarId: 'rocket',
          interests: ['dinosaurs'],
          createdAt: now,
          lastActiveAt: now,
          hasWatchedIntro: true,
          hasCompletedInterests: true
        }
      ])
    );
    localStorage.setItem(
      'space_readers_progress',
      JSON.stringify({
        'qa-a': {
          profileId: 'qa-a',
          fuelCredits: 10,
          starCredits: 1,
          currentRank: 'Recruit',
          totalWordsDecoded: 0,
          storiesCompleted: [],
          missionsCompleted: [],
          planetsUnlocked: ['earth'],
          alienLearnedWords: [],
          shipEnergy: 0,
          shipPartsUnlocked: [],
          wordHelpCount: {},
          sessionHistory: [],
          ...progress
        }
      })
    );
    localStorage.setItem(
      'space_readers_settings',
      JSON.stringify({
        parentPin: '1234',
        audioEnabled: true,
        speechRate: 1.0,
        zibClipsEnabled: false,
        activeProfileId: 'qa-a'
      })
    );
  }, extraProgress);
}

async function openBridge(page: Page) {
  await page.goto('/');
  await page.getByTestId('profile-card-qa-a').click();
  await expect(page.getByTestId('bridge-cockpit')).toBeVisible();
}

async function acceptMissionAndOpenStory(page: Page, title: string) {
  await page.getByRole('button', { name: /Start Mission/i }).click();
  await page.getByRole('button', { name: /Accept/i }).click();
  await page.getByRole('heading', { name: title }).click();
  await expect(page.getByRole('heading', { name: title })).toBeVisible();
}

test('original seven books stay first; 15 sequels append after them', () => {
  expect(STORIES.map((s) => s.id).slice(0, 7)).toEqual(ORIGINAL_IDS);
  expect(NEXT_STORIES).toHaveLength(15);
  expect(STORIES).toHaveLength(22);
  expect(STORIES.slice(7).map((s) => s.id)).toEqual(NEXT_IDS);
});

test('sequel page counts and words-per-page ramp without becoming a wall of text', () => {
  const counts = NEXT_STORIES.map((s) => s.paragraphs.length);
  expect(counts[0]).toBeGreaterThanOrEqual(9);
  expect(counts[0]).toBeLessThanOrEqual(10);
  expect(counts.at(-1)).toBeGreaterThanOrEqual(13);
  expect(counts.at(-1)).toBeLessThanOrEqual(14);
  expect(counts[0]).toBeLessThan(counts.at(-1)!);

  for (const story of NEXT_STORIES) {
    expect(story.paragraphs.length).toBeGreaterThanOrEqual(9);
    expect(story.paragraphs.length).toBeLessThanOrEqual(14);
    for (const para of story.paragraphs) {
      expect(para.image).toMatch(/^stories\/story\d+\/page\d+\.webp$/);
      const words = wordCount(para.rawText);
      // Phone-readable: never a wall of text even on the longest pages.
      expect(words, para.rawText.slice(0, 40)).toBeGreaterThan(6);
      expect(words, para.rawText.slice(0, 40)).toBeLessThanOrEqual(95);
    }
  }

  const earlyAvg =
    NEXT_STORIES.slice(0, 3).reduce(
      (sum, s) =>
        sum +
        s.paragraphs.reduce((n, p) => n + wordCount(p.rawText), 0) /
          s.paragraphs.length,
      0
    ) / 3;
  const lateAvg =
    NEXT_STORIES.slice(-3).reduce(
      (sum, s) =>
        sum +
        s.paragraphs.reduce((n, p) => n + wordCount(p.rawText), 0) /
          s.paragraphs.length,
      0
    ) / 3;
  expect(lateAvg).toBeGreaterThan(earlyAvg * 1.5);
});

test('eight missions stay in rank/prereq order and cover every sequel book', () => {
  expect(MISSIONS.map((m) => m.planetId)).toEqual(ALL_PLANETS);
  const covered = MISSIONS.flatMap((m) => m.storyIds);
  expect(covered.slice(0, 7)).toEqual(ORIGINAL_IDS);
  expect(covered.slice(7)).toEqual(NEXT_IDS);

  const nodes = getMissionMap(['mission-1', 'mission-2', 'mission-3'], 'Pilot');
  expect(nodes[3]).toMatchObject({
    mission: { planetId: 'jupiter', id: 'mission-4' },
    status: 'current',
    playable: true
  });
  expect(nodes.slice(4).every((n) => n.status === 'locked')).toBe(true);

  const home = getMissionMap(
    ['mission-1', 'mission-2', 'mission-3', 'mission-4', 'mission-5', 'mission-6', 'mission-7'],
    'Captain'
  );
  expect(home[7]).toMatchObject({
    mission: { planetId: 'home', id: 'mission-8' },
    status: 'current',
    playable: true
  });
});

test('image prompt file has one description per new page filename', () => {
  const prompts = JSON.parse(
    readFileSync('new-story-image-prompts.json', 'utf8')
  ) as Record<string, string>;
  const expected = NEXT_STORIES.flatMap((s) =>
    s.paragraphs.map((p) => p.image as string)
  );
  expect(Object.keys(prompts).sort()).toEqual([...expected].sort());
  for (const file of expected) {
    expect(prompts[file].length).toBeGreaterThan(40);
    expect(prompts[file]).toMatch(/640x480/);
  }
});

test('Bridge star map lists all eight campaign planets', async ({ page }) => {
  await seedPlayer(page);
  await openBridge(page);
  await expect(page.getByTestId('bridge-star-map')).toBeVisible();
  await expect(page.locator('.hero-planet')).toBeVisible();
  for (const planet of ALL_PLANETS.slice(1)) {
    await expect(page.getByTestId(`planet-node-${planet}`)).toHaveCount(1);
  }
});

async function expectPageImage(page: Page, srcPattern: RegExp) {
  const img = page.getByTestId('story-page-image');
  await expect(img).toBeVisible();
  await expect(img).toHaveAttribute('src', srcPattern);
  await expect.poll(async () =>
    img.evaluate((el) => (el as HTMLImageElement).naturalWidth)
  ).toBeGreaterThan(10);
}

test('sequel page shows its picture and still has no sentence 🔊', async ({ page }) => {
  await seedPlayer(page, {
    currentRank: 'Pilot',
    fuelCredits: 180,
    missionsCompleted: ['mission-1', 'mission-2', 'mission-3'],
    storiesCompleted: ORIGINAL_IDS,
    planetsUnlocked: ['earth', 'moon', 'mars', 'jupiter']
  });
  await openBridge(page);
  await acceptMissionAndOpenStory(page, 'The Storm Belt');
  // Word spans are inline-block (mx-1), so DOM text has no spaces.
  await expect(page.locator('p.story-text-large').first()).toContainText(/lefttheredplanet/i);
  await expect(page.locator('p.story-text-large .speak-btn')).toHaveCount(0);
  await expectPageImage(page, /stories\/story8\/page1\.webp/);
});

async function screenshotStory(
  page: Page,
  width: number,
  height: number,
  path: string
) {
  await page.setViewportSize({ width, height });
  await expect(page.getByRole('button', { name: /Next →|Finish/ })).toBeVisible();
  await page.screenshot({ path, fullPage: false });
}

test('short early sequel page on Chromebook and phone', async ({ page }) => {
  await seedPlayer(page, {
    currentRank: 'Pilot',
    fuelCredits: 180,
    missionsCompleted: ['mission-1', 'mission-2', 'mission-3'],
    storiesCompleted: ORIGINAL_IDS,
    planetsUnlocked: ['earth', 'moon', 'mars', 'jupiter']
  });
  await page.setViewportSize({ width: 1366, height: 768 });
  await openBridge(page);
  await acceptMissionAndOpenStory(page, 'The Storm Belt');
  await expect(page.locator('p.story-text-large').first()).toContainText(/lefttheredplanet/i);
  await expectPageImage(page, /stories\/story8\/page1\.webp/);
  await screenshotStory(
    page,
    1366,
    768,
    '/opt/cursor/artifacts/sequel-early-chromebook.png'
  );
  await screenshotStory(
    page,
    390,
    844,
    '/opt/cursor/artifacts/sequel-early-phone.png'
  );
  await screenshotStory(
    page,
    360,
    740,
    '/opt/cursor/artifacts/sequel-early-phone-narrow.png'
  );
});

test('long late sequel page on Chromebook and phone', async ({ page }) => {
  test.setTimeout(60_000);
  await seedPlayer(page, {
    currentRank: 'Captain',
    fuelCredits: 520,
    missionsCompleted: [
      'mission-1',
      'mission-2',
      'mission-3',
      'mission-4',
      'mission-5',
      'mission-6',
      'mission-7'
    ],
    storiesCompleted: [...ORIGINAL_IDS, ...NEXT_IDS.slice(0, 14)],
    planetsUnlocked: ALL_PLANETS
  });
  await page.setViewportSize({ width: 1366, height: 768 });
  await openBridge(page);
  await acceptMissionAndOpenStory(page, 'Readers of the Sky');
  const next = page.getByRole('button', { name: 'Next →' });
  const pages = NEXT_STORIES.find((s) => s.id === 'story-22-readers-sky')!.paragraphs
    .length;
  for (let i = 0; i < pages - 1; i += 1) {
    await next.click();
  }
  await expect(page.getByRole('button', { name: '✓ Finish' })).toBeVisible();
  await expect(page.getByText(/Ready,teacher/i)).toBeVisible();
  await expectPageImage(page, /stories\/story22\/page14\.webp/);
  // Long page may scroll inside the reader; Next/Finish stays on screen.
  const finish = page.getByRole('button', { name: '✓ Finish' });
  await expect(finish).toBeInViewport();
  await screenshotStory(
    page,
    1366,
    768,
    '/opt/cursor/artifacts/sequel-late-chromebook.png'
  );
  await screenshotStory(
    page,
    390,
    844,
    '/opt/cursor/artifacts/sequel-late-phone.png'
  );
  await screenshotStory(
    page,
    360,
    740,
    '/opt/cursor/artifacts/sequel-late-phone-narrow.png'
  );
});

test('Bridge star map with all missions on Chromebook and phones', async ({
  page
}) => {
  await seedPlayer(page);
  for (const [width, height, path] of [
    [1366, 768, '/opt/cursor/artifacts/star-map-all-chromebook.png'],
    [390, 844, '/opt/cursor/artifacts/star-map-all-phone.png'],
    [360, 740, '/opt/cursor/artifacts/star-map-all-phone-narrow.png']
  ] as const) {
    await page.setViewportSize({ width, height });
    await openBridge(page);
    await expect(page.getByTestId('bridge-star-map')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'First Contact' })).toBeVisible();
    for (const planet of ALL_PLANETS.slice(1)) {
      await expect(page.getByTestId(`planet-node-${planet}`)).toHaveCount(1);
    }
    for (const planet of ALL_PLANETS.slice(1)) {
      await expect(page.getByTestId(`planet-node-${planet}`)).toBeVisible();
    }
    await page.screenshot({ path, fullPage: false });
  }
});
