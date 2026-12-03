/**
 * Bridge cockpit: one scene (not boxed cards), star-map, console, phone HUD.
 */
import { test, expect, type Page } from '@playwright/test';
import { getMissionMap } from '../src/data/missions';
import { SHIP_PARTS } from '../src/data/ship';

async function seedPlayer(page: Page, extraProgress: Record<string, unknown> = {}) {
  await page.addInitScript((progress) => {
    const now = Date.now();
    localStorage.setItem('space_readers_profiles', JSON.stringify([{
      id: 'qa-a',
      name: 'Maya',
      avatarId: 'astronaut-1',
      interests: ['dinosaurs'],
      createdAt: now,
      lastActiveAt: now,
      hasWatchedIntro: true,
      hasCompletedInterests: true
    }]));
    localStorage.setItem('space_readers_progress', JSON.stringify({
      'qa-a': {
        profileId: 'qa-a',
        fuelCredits: 5,
        starCredits: 42,
        currentRank: 'Cadet',
        totalWordsDecoded: 0,
        storiesCompleted: [],
        missionsCompleted: [],
        planetsUnlocked: ['earth'],
        alienLearnedWords: [],
        shipEnergy: 40,
        shipPartsUnlocked: ['boosters'],
        wordHelpCount: {},
        sessionHistory: [],
        ...progress
      }
    }));
    localStorage.setItem('space_readers_settings', JSON.stringify({
      parentPin: '1234',
      audioEnabled: true,
      speechRate: 1.0,
      zibClipsEnabled: false,
      activeProfileId: 'qa-a'
    }));
  }, extraProgress);
}

async function openBridge(page: Page) {
  await page.goto('/');
  await page.getByTestId('profile-card-qa-a').click();
  await expect(page.getByTestId('bridge-cockpit')).toBeVisible();
}

async function waitForBridgeArt(page: Page) {
  const zib = page.locator('.bridge-zib-figure');
  await zib.waitFor({ state: 'visible' });
  await zib.evaluate((img: HTMLImageElement) => {
    if (img.complete && img.naturalWidth > 0) return;
    return new Promise<void>((resolve) => {
      img.onload = () => resolve();
      img.onerror = () => resolve();
      window.setTimeout(() => resolve(), 2500);
    });
  });
  await page.locator('[data-testid="zib-ship"] svg').waitFor({ state: 'visible' });
}

function boxesOverlap(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number }
) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

test('mission map marks Earth current and later planets locked for a new Cadet', () => {
  const nodes = getMissionMap([], 'Cadet');
  expect(nodes.map((n) => n.mission.planetId)).toEqual([
    'earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'home'
  ]);
  expect(nodes[0]).toMatchObject({ status: 'current', playable: true });
  expect(nodes.slice(1).every((n) => n.status === 'locked' && !n.playable)).toBe(true);
});

test('completed First Contact then current is the Moon', () => {
  const nodes = getMissionMap(['mission-1'], 'Cadet');
  expect(nodes[0]).toMatchObject({ status: 'completed', completed: true });
  expect(nodes[1]).toMatchObject({ status: 'current', playable: true });
  expect(nodes[2].status).toBe('locked');
});

test('Bridge cockpit has the ship, Zib line, console, and no space-cards', async ({ page }) => {
  await seedPlayer(page);
  await openBridge(page);

  await expect(page.getByTestId('zib-ship')).toBeVisible();
  await expect(page.getByTestId('zib-ship')).toHaveAttribute('data-ship-layout', 'upright');
  await expect(page.getByTestId('bridge-ship-energy')).toHaveText('40 / 100');
  await expect(page.locator('.ship-part-base-fins')).toHaveCount(1);
  await expect(page.locator('.ship-part-boosters')).toHaveCount(1);
  await expect(page.getByTestId('cockpit-dashboard')).toBeVisible();
  await expect(page.getByTestId('cockpit-overhead')).toBeVisible();
  await expect(page.locator('.bridge-zib-figure')).toHaveAttribute('src', /zib-wave\.webp/);
  await expect(page.getByTestId('bridge-rank-card')).toBeVisible();
  await expect(page.getByTestId('rank-badge-Cadet')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'First Contact' })).toBeVisible();
  await expect(page.getByRole('button', { name: /START MISSION/i })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Briefing' })).toBeVisible();
  await expect(page.getByTestId('bridge-switch-player')).toBeVisible();
  await expect(page.getByTestId('parent-zone-button')).toBeVisible();
  await expect(page.getByText('Parents', { exact: true })).toBeVisible();
  await expect(page.getByText('Switch', { exact: true })).toBeVisible();
  await expect(page.getByTestId('planet-node-moon')).toBeVisible();
  await expect(page.getByTestId('planet-node-mars')).toBeVisible();
  await expect(page.locator('.bridge-cockpit .space-card')).toHaveCount(0);
  await expect(page.locator('.idle-glow, .pulse-action, .pulse-idle')).toHaveCount(0);
});

test('completed planet opens that mission library', async ({ page }) => {
  await seedPlayer(page, { missionsCompleted: ['mission-1'] });
  await openBridge(page);
  await page.getByTestId('planet-node-earth').click();
  await expect(page.getByRole('heading', { level: 2, name: 'First Contact' })).toBeVisible();
  await expect(page.getByText('Zib crash-landed near our base.')).toBeVisible();
});

async function assertNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => {
    const root = document.querySelector('.bridge-cockpit') as HTMLElement | null;
    if (!root) return { scroll: 0, client: 0 };
    return { scroll: root.scrollWidth, client: root.clientWidth };
  });
  expect(overflow.scroll, `horizontal overflow ${overflow.scroll} > ${overflow.client}`).toBeLessThanOrEqual(overflow.client + 1);
}

async function assertMinTap(page: Page, testId: string) {
  const box = await page.getByTestId(testId).boundingBox();
  expect(box, testId).toBeTruthy();
  expect(box!.height, `${testId} height`).toBeGreaterThanOrEqual(44);
  expect(box!.width, `${testId} width`).toBeGreaterThanOrEqual(44);
}

async function assertUnobstructed(page: Page, locator: ReturnType<Page['locator']>, label: string) {
  const box = await locator.boundingBox();
  expect(box, `${label} box`).toBeTruthy();
  const covered = await locator.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(12, r.height / 2));
    return !hit || !(el === hit || el.contains(hit));
  });
  expect(covered, `${label} is covered by another layer`).toBe(false);
}

test('desktop 1920x1080 cockpit', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await seedPlayer(page);
  await openBridge(page);
  await waitForBridgeArt(page);
  await expect(page.getByTestId('zib-ship')).toBeVisible();
  await assertNoHorizontalScroll(page);
  await assertInsetFromEdges(page, 20);
  await expect(page.getByText('Maya')).toBeVisible();
  await assertUnobstructed(page, page.getByRole('button', { name: /START MISSION/i }), 'START MISSION');
  await assertUnobstructed(page, page.getByRole('button', { name: 'Briefing' }), 'Briefing');
  await page.screenshot({ path: '/opt/cursor/artifacts/bridge-cockpit-desktop.png' });
});

test('Chromebook 1366x768 cockpit', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await seedPlayer(page);
  await openBridge(page);
  await waitForBridgeArt(page);
  await expect(page.getByRole('button', { name: /START MISSION/i })).toBeVisible();
  await assertNoHorizontalScroll(page);
  await assertInsetFromEdges(page, 20);
  await assertZibCompanionScale(page);
  await assertUnobstructed(page, page.getByRole('button', { name: /START MISSION/i }), 'START MISSION');
  await page.screenshot({ path: '/opt/cursor/artifacts/bridge-cockpit-chromebook.png' });
});

test('phone 390x844 cockpit', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seedPlayer(page);
  await openBridge(page);
  await waitForBridgeArt(page);
  await expect(page.getByRole('button', { name: /START MISSION/i })).toBeVisible();
  await assertMinTap(page, 'bridge-switch-player');
  await assertMinTap(page, 'parent-zone-button');
  await assertNoHorizontalScroll(page);
  await assertInsetFromEdges(page, 12);
  await assertZibCompanionScale(page);
  await expect(page.getByText('Maya')).toBeVisible();
  await assertUnobstructed(page, page.getByRole('button', { name: /START MISSION/i }), 'START MISSION');
  await assertUnobstructed(page, page.getByRole('button', { name: 'Briefing' }), 'Briefing');
  const rankBox = await page.getByTestId('bridge-rank-card').boundingBox();
  const toolsBox = await page.getByTestId('cockpit-overhead').boundingBox();
  expect(rankBox && toolsBox).toBeTruthy();
  expect(boxesOverlap(rankBox!, toolsBox!), 'rank overlaps overhead tools').toBe(false);
  await page.screenshot({ path: '/opt/cursor/artifacts/bridge-cockpit-phone.png' });
});

test('phone 360x740 cockpit', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await seedPlayer(page);
  await openBridge(page);
  await waitForBridgeArt(page);
  await expect(page.getByRole('button', { name: /START MISSION/i })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Briefing' })).toBeVisible();
  await assertNoHorizontalScroll(page);
  await assertInsetFromEdges(page, 12);
  await page.screenshot({ path: '/opt/cursor/artifacts/bridge-cockpit-phone-narrow.png' });
});

test('landscape phone keeps START on screen', async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 360 });
  await seedPlayer(page);
  await openBridge(page);
  await waitForBridgeArt(page);
  await expect(page.getByRole('button', { name: /START MISSION/i })).toBeVisible();
  await assertNoHorizontalScroll(page);
  await assertUnobstructed(page, page.getByRole('button', { name: /START MISSION/i }), 'START MISSION');
  await page.screenshot({ path: '/opt/cursor/artifacts/bridge-cockpit-phone-landscape.png' });
});

async function assertInsetFromEdges(page: Page, minPx: number) {
  const cockpit = await page.getByTestId('bridge-cockpit').boundingBox();
  const player = await page.locator('.bridge-player').boundingBox();
  const tools = await page.getByTestId('bridge-switch-player').boundingBox();
  const start = await page.getByRole('button', { name: /START MISSION/i }).boundingBox();
  expect(cockpit && player && tools && start).toBeTruthy();
  expect(player!.x - cockpit!.x, 'player left inset').toBeGreaterThanOrEqual(minPx);
  expect(
    cockpit!.x + cockpit!.width - (tools!.x + tools!.width),
    'tools right inset'
  ).toBeGreaterThanOrEqual(minPx);
  expect(
    cockpit!.y + cockpit!.height - (start!.y + start!.height),
    'start bottom inset'
  ).toBeGreaterThanOrEqual(minPx);
}

async function assertZibCompanionScale(page: Page) {
  const ship = await page.getByTestId('zib-ship').boundingBox();
  const zib = await page.locator('.bridge-zib-figure').boundingBox();
  const planet = await page.locator('.hero-planet').boundingBox();
  const speech = await page.locator('.zib-speech').boundingBox();
  expect(ship && zib && planet && speech).toBeTruthy();
  const ratio = zib!.height / ship!.height;
  expect(ratio, `zib/ship height ${ratio}`).toBeGreaterThanOrEqual(0.52);
  expect(ratio, `zib/ship height ${ratio}`).toBeLessThanOrEqual(0.68);
  const crop = await page.locator('.bridge-zib-figure').evaluate((img: HTMLImageElement) => {
    const box = img.getBoundingClientRect();
    return {
      natural: img.naturalWidth / img.naturalHeight,
      display: box.width / box.height
    };
  });
  expect(
    Math.abs(crop.natural - crop.display),
    `zib cropped (natural ${crop.natural}, display ${crop.display})`
  ).toBeLessThan(0.08);
  expect(boxesOverlap(zib!, ship!), 'zib overlaps ship').toBe(false);
  expect(boxesOverlap(speech!, ship!), 'speech overlaps ship').toBe(false);
  const feet = zib!.y + zib!.height;
  expect(feet, 'feet above planet').toBeGreaterThan(planet!.y - 12);
  expect(feet, 'feet below planet').toBeLessThan(planet!.y + planet!.height + 8);
}

for (let n = 0; n <= SHIP_PARTS.length; n += 1) {
  const unlocked = SHIP_PARTS.slice(0, n).map((part) => part.id);

  test(`Bridge ship keeps base fins plus parts 0-${n}`, async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await seedPlayer(page, {
      shipEnergy: 20,
      shipPartsUnlocked: unlocked
    });
    await openBridge(page);
    await waitForBridgeArt(page);
    await expect(page.getByTestId('zib-ship')).toHaveAttribute('data-ship-part-count', String(n));
    await expect(page.locator('.ship-part-base-fins')).toHaveCount(1);
    for (let i = 0; i < n; i += 1) {
      await expect(page.locator(`.ship-part-${SHIP_PARTS[i].id}`)).toHaveCount(1);
    }
    for (let i = n; i < SHIP_PARTS.length; i += 1) {
      await expect(page.locator(`.ship-part-${SHIP_PARTS[i].id}`)).toHaveCount(0);
    }
    await page.locator('[data-testid="bridge-ship-card"]').screenshot({
      path: `/opt/cursor/artifacts/bridge-ship-parts-${n}.png`
    });
  });
}
