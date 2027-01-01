import { expect, test, type Browser, type Page } from '@playwright/test';
import { card, createRoom, joinRoom, newPerson, participant } from './helpers';

/** Host and Bob in a room. */
async function two(browser: Browser) {
  const host = await newPerson(browser), bob = await newPerson(browser);
  const code = await createRoom(host.page, { name: 'Host', room: 'Keyboard' });
  await joinRoom(bob.page, code, 'Bob');
  await expect(participant(host.page, 'Bob')).toBeVisible();
  return { code, host: host.page, bob: bob.page, close: async () => { await host.context.close(); await bob.context.close(); } };
}
const more = (page: Page) => page.getByRole('button', { name: 'More', exact: true });
const outcome = (page: Page) => page.locator('[data-outcome]');

test('the More menu: the arrow keys reach the issue link and pass a locked setting', async ({ browser }) => {
  const { code, host, close } = await two(browser);
  expect((await host.request.post(`/api/rooms/${code}/settings`, { data: { anonymous: true } })).ok()).toBe(true);
  await card(host, '5').click();
  await more(host).click();
  const anonymous = host.getByRole('menuitemcheckbox', { name: /Anonymous/ });
  await expect(anonymous).toHaveAttribute('aria-disabled', 'true');
  await anonymous.focus();
  await host.keyboard.press('Enter');
  await expect(anonymous).toHaveAttribute('aria-checked', 'true');
  await host.keyboard.press('ArrowDown');
  await expect(anonymous).not.toBeFocused();
  await host.keyboard.press('ArrowUp');
  await expect(anonymous).toBeFocused();

  const link = host.getByRole('menu').getByRole('textbox');
  for (let i = 0; i < 10 && !await link.evaluate(el => el === document.activeElement); i++) await host.keyboard.press('ArrowDown');
  await expect(link).toBeFocused();
  await host.keyboard.type('https://jira.example.com/browse/{key}');
  await host.keyboard.press('ArrowDown');
  await expect(link).not.toBeFocused();
  await host.keyboard.press('ArrowUp');
  await expect(link).toBeFocused();
  await expect(link).toHaveValue('https://jira.example.com/browse/{key}');
  await close();
});

test('closing a dialog gives the keyboard back to what opened it', async ({ browser }) => {
  const { context, page } = await newPerson(browser);
  await createRoom(page, { name: 'Host', room: 'Focus' });
  const profile = page.getByRole('button', { name: 'Profile: Host' });
  await page.setViewportSize({ width: 1280, height: 800 });
  await profile.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog').getByRole('textbox')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(profile).toBeFocused();

  // On a phone the profile opens from a menu that is gone by then.
  await page.setViewportSize({ width: 390, height: 800 });
  await more(page).click();
  await page.getByRole('menuitem', { name: /Profile/ }).click();
  await expect(page.getByRole('dialog').getByRole('textbox')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(more(page)).toBeFocused();
  await context.close();
});

test('a round for a screen reader: who has voted, the outcome once the cards have turned, and the next button', async ({ browser }) => {
  const { host, bob, close } = await two(browser);
  await expect(outcome(host)).toBeEmpty();
  await expect(participant(host, 'Bob')).toContainText('No vote yet');
  await card(bob, '40').click();
  await expect(participant(host, 'Bob')).toContainText('Has voted');
  await card(host, '1').click();
  const reveal = host.getByRole('button', { name: /Reveal Votes/ });
  await reveal.focus();
  await host.keyboard.press('Enter');
  // Drawn out: nothing is said before the last card.
  await expect(host.locator('[data-drama]')).toBeVisible();
  await expect(outcome(host)).toBeEmpty();
  await expect(outcome(host)).toContainText('votes from 1 to 40');
  await expect(outcome(bob)).toContainText('votes from 1 to 40');
  await expect(host.getByRole('button', { name: 'New Round' })).toBeFocused();
  // Nobody else's keyboard is moved.
  await expect(bob.getByRole('button', { name: 'New Round' })).not.toBeFocused();
  await host.keyboard.press('Enter');
  await expect(outcome(host)).toBeEmpty();
  await close();
});

test('clearing the stories asks first', async ({ browser }) => {
  const { context, page } = await newPerson(browser);
  const code = await createRoom(page, { name: 'Host', room: 'Clear' });
  expect((await page.request.post(`/api/rooms/${code}/queue`, { data: { items: ['Login', 'Search', 'Export'] } })).ok()).toBe(true);
  const clear = page.getByRole('button', { name: 'Clear', exact: true });
  await page.getByRole('region', { name: 'Story' }).getByRole('button', { name: /^Stories/ }).click();
  const ask = page.getByRole('alertdialog');
  await clear.click();
  await expect(ask).toContainText('3 stories');
  await ask.getByRole('button', { name: 'Cancel' }).click();
  await expect(ask).toHaveCount(0);
  await expect(clear).toBeFocused();
  await expect(page.locator('[data-queue-row]').filter({ hasText: 'Export' })).toBeVisible();
  await clear.click();
  await ask.getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(page.locator('[data-queue-row]')).toHaveCount(0);
  await context.close();
});
