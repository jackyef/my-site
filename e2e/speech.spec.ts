import { test, expect } from '@playwright/test';

test('speech demo switches language, recovers and copies plain text', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => {
    let denied = true;
    class MockSpeech {
      lang = '';
      onstart?: () => void;
      onend?: () => void;
      onresult?: (data: unknown) => void;
      onerror?: (data: unknown) => void;
      start() {
        if (denied) {
          denied = false;
          this.onerror?.({ error: 'not-allowed' });
          this.onend?.();
          return;
        }
        this.onstart?.();
        this.onresult?.({
          resultIndex: 0,
          results: [{ isFinal: false, 0: { transcript: 'Selamat…' } }],
        });
      }
      stop() {
        this.onresult?.({
          resultIndex: 0,
          results: [
            {
              isFinal: true,
              0: {
                transcript:
                  this.lang === 'id-ID' ? 'Selamat <pagi>' : 'Good morning',
              },
            },
          ],
        });
        this.onend?.();
      }
      abort() {}
    }
    Object.defineProperty(window, 'SpeechRecognition', { value: MockSpeech });
    Object.defineProperty(window, 'webkitSpeechRecognition', {
      value: MockSpeech,
    });
  });
  await page.goto('/experiments/speech-to-text');
  await page.getByRole('button', { name: 'Switch to Indonesian' }).click();
  await expect(page.getByText('“Selamat pagi, Jakarta.”')).toBeVisible();
  const start = page.getByRole('button', { name: 'Start listening' });
  await start.click();
  await expect(page.locator('main [role=alert]')).toContainText('blocked');
  await start.click();
  await expect(page.getByText('Selamat…')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Switch to English' }),
  ).toBeDisabled();
  await page.getByRole('button', { name: 'Stop listening' }).click();
  await expect(page.getByText('Selamat <pagi>')).toBeVisible();
  await page.getByRole('button', { name: 'Copy transcript' }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'Selamat <pagi>',
  );
  await page.getByRole('button', { name: 'Clear transcript' }).click();
  await expect(page.getByText('Your words will appear here.')).toBeVisible();
});
