import { expect, test, type Browser, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { card, createRoom, joinRoom, newPerson, participant } from './helpers';

/** A host and guests in one room, each on their own page. */
async function table(browser: Browser, guests: string[], prepare?: (page: Page) => Promise<void>) {
  const people = await Promise.all(['Host', ...guests].map(() => newPerson(browser)));
  await Promise.all(people.map(({ page }) => prepare?.(page)));
  const [host, ...others] = people.map(({ page }) => page);
  const code = await createRoom(host, { name: 'Host', room: 'Fun' });
  for (const [i, page] of others.entries()) await joinRoom(page, code, guests[i]);
  await expect(host.locator('[data-participant-id]')).toHaveCount(people.length);
  return { code, host, others, close: () => Promise.all(people.map(({ context }) => context.close())) };
}
const settings = (page: Page, code: string, data: Record<string, unknown>) => page.request.post(`/api/rooms/${code}/settings`, { data });
/** The canvas things fly on: there only while something is in the air. */
const air = (page: Page) => page.locator('canvas[data-fun]');

async function throwAt(page: Page, name: string, thing: string) {
  await participant(page, name).hover();
  await page.getByRole('button', { name: `React to ${name}` }).click();
  await page.getByRole('menuitem', { name: thing }).click();
}
async function playAndReveal(pages: Page[], cards: string[]) {
  for (const [i, page] of pages.entries()) await card(page, cards[i]).click();
  await expect(pages[0].getByRole('progressbar', { name: 'vote' })).toHaveAttribute('aria-valuenow', String(cards.length));
  await pages[0].getByRole('button', { name: /Reveal Votes/ }).click();
}

test('a snowball flies on every screen; whoever is hit sees who threw it, and throws it back', async ({ browser }) => {
  const { host, others: [bob, carol], close } = await table(browser, ['Bob', 'Carol']);
  await throwAt(host, 'Bob', 'Throw a snowball');
  await Promise.all([host, bob, carol].map(page => expect(air(page)).toBeAttached()));
  await expect(bob.getByText('Host threw a snowball at you')).toBeVisible();
  await expect(carol.getByText(/threw a snowball/)).toHaveCount(0);

  // Its message stays while the keyboard is on its button (it goes after five seconds otherwise).
  await bob.getByRole('button', { name: 'Throw back' }).focus();
  await bob.waitForTimeout(5500);
  await bob.getByRole('button', { name: 'Throw back' }).press('Enter');
  await expect(bob.getByText('Host threw a snowball at you')).toHaveCount(0);
  await expect(bob.getByRole('button', { name: 'React to Host' })).toBeFocused();
  await expect(host.getByText('Bob threw a snowball at you')).toBeVisible();
  // It melts, and nothing is left over the page.
  await expect(air(carol)).toHaveCount(0, { timeout: 10_000 });

  await throwAt(carol, 'Host', 'Throw a paper plane');
  await expect(host.getByText('Carol sent you a paper plane')).toBeVisible();
  await throwAt(carol, 'Host', 'Throw confetti');
  await expect(host.getByText('Carol threw confetti at you')).toBeVisible();
  await close();
});

test('the menu for the whole room has nothing to throw, and without reactions nobody throws', async ({ browser }) => {
  const { code, host, others: [bob], close } = await table(browser, ['Bob']);
  await host.getByRole('button', { name: 'Send a reaction' }).click();
  await expect(host.getByRole('menuitem')).toHaveCount(6);
  await host.keyboard.press('Escape');
  expect((await settings(host, code, { reactions: false })).ok()).toBe(true);
  await expect(bob.getByRole('button', { name: 'React to Host' })).toHaveCount(0);
  await close();
});

test('reduced motion: a throw shows over the seat, and a reveal shows its result at once', async ({ browser }) => {
  const { host, others: [bob], close } = await table(browser, ['Bob'], page => page.emulateMedia({ reducedMotion: 'reduce' }));
  await throwAt(host, 'Bob', 'Throw a snowball');
  await expect(bob.locator('[data-seat]')).toHaveText('❄️');
  await expect(bob.getByText('Host threw a snowball at you')).toBeVisible();
  await expect(air(bob)).toHaveCount(0);
  await playAndReveal([host, bob], ['1', '40']);
  await expect(host.locator('[data-moment=apart]')).toHaveText('You need to talk');
  await expect(host.locator('[data-drama]')).toHaveCount(0);
  await close();
});

test('far apart: the cards turn one by one, then the storm; joining later shows only the result', async ({ browser }) => {
  const { code, host, others: [bob], close } = await table(browser, ['Bob']);
  await playAndReveal([host, bob], ['1', '40']);
  await expect(host.locator('[data-drama]')).toBeVisible();
  // The result waits for the last card, and so does the next round.
  await expect(host.locator('[data-moment], .pc-match')).toHaveCount(0);
  await expect(host.getByRole('button', { name: 'New Round' })).toHaveCount(0);
  await expect(host.locator('[data-moment=apart]')).toBeVisible();
  await expect(air(host)).toBeAttached();
  await expect(air(host)).toHaveCount(0, { timeout: 10_000 });

  const late = await newPerson(browser);
  await joinRoom(late.page, code, 'Late');
  await expect(late.page.locator('[data-moment=apart]')).toBeVisible();
  await expect(late.page.locator('[data-drama]')).toHaveCount(0);
  await late.context.close();
  await close();
});

test('nobody knows, everyone agrees, and an ordinary round', async ({ browser }) => {
  const { host, others: [bob], close } = await table(browser, ['Bob']);
  await playAndReveal([host, bob], ['?', '?']);
  await expect(host.locator('[data-moment=lost]')).toBeVisible();
  await host.getByRole('button', { name: 'New Round' }).click();
  await playAndReveal([host, bob], ['5', '5']);
  await expect(host.locator('[data-consensus]')).toBeVisible();
  await expect(air(host)).toBeAttached();
  await host.getByRole('button', { name: 'New Round' }).click();
  await playAndReveal([host, bob], ['5', '8']);
  await expect(host.getByText('Suggested')).toBeVisible();
  await expect(host.locator('[data-moment]')).toHaveCount(0);
  await close();
});

test('the host turns the drama off: the result comes at once and says nothing more', async ({ browser }) => {
  const { host, others: [bob], close } = await table(browser, ['Bob']);
  await host.getByRole('button', { name: 'More', exact: true }).click();
  const drama = host.getByRole('menuitemcheckbox', { name: 'Dramatic reveals' });
  await expect(drama).toHaveAttribute('aria-checked', 'true');
  await drama.click();
  await expect(drama).toHaveAttribute('aria-checked', 'false');
  await host.keyboard.press('Escape');
  await playAndReveal([host, bob], ['1', '40']);
  await expect(host.getByText('Suggested')).toBeVisible();
  await expect(host.locator('[data-moment], [data-drama]')).toHaveCount(0);
  await expect(air(host)).toHaveCount(0);
  await close();
});

test('an anonymous round far apart does not strike anyone', async ({ browser }) => {
  const { code, host, others: [bob], close } = await table(browser, ['Bob']);
  expect((await settings(host, code, { anonymous: true })).ok()).toBe(true);
  await expect(host.getByRole('button', { name: /Reveal Votes/ })).toBeVisible();
  await playAndReveal([host, bob], ['1', '40']);
  await expect(host.locator('[data-moment=apart]')).toBeVisible();
  await host.waitForTimeout(400);
  await expect(air(host)).toHaveCount(0);
  await close();
});

test('a card played ahead by someone who is not there stays face down until the last seat has turned', async ({ browser }) => {
  const { code, host, others: [bob, carol], close } = await table(browser, ['Bob', 'Carol']);
  const api = (page: Page, action: string, data: unknown) => page.request.post(`/api/rooms/${code}/${action}`, { data });
  expect((await api(host, 'queue', { items: ['Login', 'Search'] })).ok()).toBe(true);
  expect((await api(carol, 'early', { item: 'Search', card: '5' })).ok()).toBe(true);
  // Her page closed, her seat is freed after a while (15 seconds).
  test.slow();
  await carol.goto('about:blank');
  await expect(host.locator('[data-participant-id]')).toHaveCount(2, { timeout: 30_000 });
  await card(host, '3').click();
  await host.getByRole('button', { name: /Reveal Votes/ }).click();
  await host.getByRole('button', { name: 'New Round' }).click();
  await expect(host.locator('[data-ahead-votes]')).toBeVisible();

  await playAndReveal([host, bob], ['5', '5']);
  await expect(host.locator('[data-drama]')).toBeVisible();
  await expect(host.locator('.pc-match')).toHaveCount(0);
  await expect(host.locator('[data-ahead-votes]')).not.toContainText('5');
  await expect(host.locator('[data-ahead-votes] .pc-match')).toHaveText('5');
  await close();
});

test('alone at a themed table, the invitation is readable', async ({ browser }) => {
  const { code, host, close } = await table(browser, []);
  await host.emulateMedia({ reducedMotion: 'reduce' });
  for (const tableTheme of ['space', 'forest', 'casino', 'retro']) {
    expect((await settings(host, code, { tableTheme })).ok()).toBe(true);
    await expect(host.locator(`.scene-${tableTheme}`)).toBeVisible();
    await expect(host.locator('[data-invite]')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  }
  await close();
});

test('table themes: the host picks, everyone sees it, no other is loaded, and text stays readable', async ({ browser }) => {
  test.slow();
  const { host, others: [bob], close } = await table(browser, ['Bob']);
  await expect(bob.locator('.scene')).toHaveCount(0);
  const found: string[] = [];
  for (const [name, theme] of [['Space', 'space'], ['Forest', 'forest'], ['Casino', 'casino'], ['Retro', 'retro']]) {
    await host.getByRole('button', { name: 'More', exact: true }).click();
    await host.getByRole('menuitemradio', { name }).click();
    await expect(host.getByRole('menuitemradio', { name })).toHaveAttribute('aria-checked', 'true');
    await host.keyboard.press('Escape');
    await expect(bob.locator(`.scene-${theme}`)).toBeVisible();
    // One scene at a time.
    await expect(bob.locator('.scene')).toHaveCount(1);
    await bob.emulateMedia({ reducedMotion: 'reduce', colorScheme: theme === 'casino' ? 'dark' : 'light' });
    const { violations } = await new AxeBuilder({ page: bob }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    found.push(...violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => `${theme}: ${v.id} ${v.nodes[0].target.join(' ')}`));
  }
  expect(found).toEqual([]);
  // A guest has no such choice.
  await bob.getByRole('button', { name: 'More', exact: true }).click();
  await expect(bob.getByRole('menuitemradio', { name: 'Space' })).toHaveCount(0);
  await host.getByRole('button', { name: 'More', exact: true }).click();
  await host.getByRole('menuitemradio', { name: 'Plain' }).click();
  await expect(bob.locator('.scene')).toHaveCount(0);
  await close();
});
