import { expect, test, type Page } from '@playwright/test';
import { card, createRoom, joinRoom, me, newPerson } from './helpers';

/** Play one story alone or with others already voted, and take `value` as its estimate. */
async function play(page: Page, api: string, story: string, value: string) {
  for (const [path, data] of [['item', { item: story }], ['vote', { card: value }], ['reveal', {}], ['reset', { final: value }]] as const) {
    expect((await page.request.post(`${api}/${path}`, { data })).ok(), path).toBe(true);
  }
}

test('a wrong result is corrected or removed, and a story estimated again counts once', async ({ browser }) => {
  const { context, page } = await newPerson(browser);
  const code = await createRoom(page, { name: 'Ada', room: 'Results' });
  const api = `/api/rooms/${code}`;
  await play(page, api, 'Login', '8');
  await play(page, api, 'Logout', '5');
  const history = page.getByRole('button', { name: /^History/ });
  await history.click();

  await page.getByRole('button', { name: 'Change or remove the result: Login' }).click();
  await page.getByRole('group', { name: 'Choose the right estimate: Login' }).getByRole('button', { name: '3', exact: true }).click();
  await expect.poll(async () => (await (await page.request.get(api)).json()).history.map((h: { final: string }) => h.final)).toEqual(['3', '5']);

  // Again: the new result takes the old one's place.
  await page.getByRole('button', { name: 'Estimate again: Login' }).click();
  await card(page, '13').click();
  await expect.poll(async () => Object.keys((await (await page.request.get(api)).json()).votes).length).toBe(1);
  expect((await page.request.post(`${api}/reset`, { data: { final: '13' } })).ok()).toBe(true);
  await expect.poll(async () => (await (await page.request.get(api)).json()).history.map((h: { item: string; final: string }) => `${h.item} ${h.final}`)).toEqual(['Logout 5', 'Login 13']);

  await page.getByRole('button', { name: 'Change or remove the result: Logout' }).click();
  await page.getByRole('button', { name: 'Remove from the results' }).click();
  await expect(history).toContainText('1');
  await context.close();
});

test('the host starts a new session in the same room, under a new name', async ({ browser }) => {
  const host = await newPerson(browser);
  const guest = await newPerson(browser);
  const code = await createRoom(host.page, { name: 'Ada', room: 'Sprint 42' });
  await joinRoom(guest.page, code, 'Bob');
  await play(host.page, `/api/rooms/${code}`, 'Login', '8');
  await guest.page.getByRole('button', { name: /^History/ }).click();
  await expect(guest.page.getByRole('button', { name: 'Start a new session' })).toHaveCount(0);

  await host.page.getByRole('button', { name: /^History/ }).click();
  await host.page.getByRole('button', { name: 'Start a new session' }).click();
  const dialog = host.page.getByRole('dialog', { name: 'Start a new session' });
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await dialog.getByRole('textbox', { name: 'Room name' }).fill('Sprint 43');
  await dialog.getByRole('button', { name: 'Start new session' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(guest.page.getByRole('heading', { name: 'Sprint 43' })).toBeVisible();
  await expect(guest.page.getByRole('button', { name: /^History/ })).toHaveCount(0);
  await Promise.all([host.context.close(), guest.context.close()]);
});

test('a stream that goes silent without closing is noticed and opened again', async ({ browser }) => {
  test.setTimeout(90_000);
  const { context, page } = await newPerson(browser);
  await page.clock.install();
  let streams = 0;
  page.on('request', request => { if (request.url().endsWith('/events')) streams++; });
  await createRoom(page, { name: 'Ada', room: 'Silent' });
  const before = streams;
  // The first ping comes after 20 real seconds; the page's own clock then jumps past the limit.
  await page.waitForTimeout(21_000);
  await page.clock.fastForward(61_000);
  await expect.poll(() => streams).toBeGreaterThan(before);
  await expect(page.getByText('Reconnecting')).toHaveCount(0);
  await context.close();
});

test('a part of the page that could not be loaded opens once it can', async ({ browser }) => {
  const { context, page } = await newPerson(browser);
  await createRoom(page, { name: 'Ada', room: 'Flaky' });
  // Before the rest is fetched ahead: every file asked for from now on fails.
  await context.setOffline(true);
  await me(page, 'Ada').click();
  await page.waitForTimeout(1000);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await context.setOffline(false);
  await expect(page.getByRole('dialog')).toBeVisible({ timeout: 15_000 });
  await context.close();
});
