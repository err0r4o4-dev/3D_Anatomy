import { expect, test, type Page } from '@playwright/test';

type Debug = { drawCalls: number; visibleCount: number; selected: string | null; total: number };
const debug = (page: Page) => page.evaluate(() => (window as unknown as { __anatomy: Debug }).__anatomy);

async function openReady(page: Page) {
  await page.goto('/');
  await expect(page.locator('[data-scene-state="ready"]')).toBeVisible({ timeout: 45_000 });
}

test('loads the gross muscle scene with status, disclaimer and one draw call', async ({ page }) => {
  await openReady(page);
  await expect(page.getByText('ยังไม่ผ่านการตรวจทาน')).toBeVisible();
  await expect(page.getByText('สิทธิ์การใช้งาน: รอยืนยัน')).toBeVisible();
  await expect(page.getByText(/Not for clinical use/)).toBeVisible();
  await expect(page.getByRole('list', { name: 'โครงสร้าง' }).getByRole('listitem')).toHaveCount(323);
  await expect.poll(async () => (await debug(page)).drawCalls).toBe(1);
});

test('selecting from the list updates the info panel and the 3D selection', async ({ page }) => {
  await openReady(page);
  await page.getByRole('searchbox', { name: 'ค้นหาโครงสร้าง' }).fill('tibialis anterior');
  await page.getByRole('button', { name: 'Right tibialis anterior', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Right tibialis anterior' })).toBeVisible();
  expect((await debug(page)).selected).toBe('FJ1439');
});

test('isolate shows only the selected structure and show-all restores it', async ({ page }) => {
  await openReady(page);
  await page.getByRole('searchbox', { name: 'ค้นหาโครงสร้าง' }).fill('Left gracilis');
  await page.getByRole('button', { name: 'Left gracilis', exact: true }).click();
  await page.getByRole('button', { name: 'แยกส่วน' }).click();
  await expect.poll(async () => (await debug(page)).visibleCount).toBe(1);
  await page.getByRole('button', { name: 'แสดงทั้งหมด' }).click();
  await expect.poll(async () => (await debug(page)).visibleCount).toBe(323);
});

test('clicking the model selects a structure', async ({ page }) => {
  await openReady(page);
  const canvas = page.locator('canvas');
  const box = (await canvas.boundingBox())!;
  await canvas.click({ position: { x: box.width / 2, y: box.height * 0.35 } });
  await expect.poll(async () => (await debug(page)).selected).not.toBeNull();
  await expect(page.getByText('รหัสชิ้นส่วน')).toBeVisible();
});

test('drill-down is disabled with a reason when no deeper scene exists', async ({ page }) => {
  await openReady(page);
  await page.getByRole('searchbox', { name: 'ค้นหาโครงสร้าง' }).fill('Right gracilis');
  await page.getByRole('button', { name: 'Right gracilis', exact: true }).click();
  await expect(page.getByRole('button', { name: 'เจาะลึก' })).toBeDisabled();
  await expect(page.getByText('ยังไม่มีโมเดลที่ผ่านการตรวจสอบ')).toBeVisible();
});

test('a failed model load shows retry and recovers', async ({ page }) => {
  await page.route('**/local-assets/*.glb', (route) => route.abort());
  await page.goto('/');
  await expect(page.locator('[data-scene-state="error"]')).toBeVisible({ timeout: 45_000 });
  await page.unroute('**/local-assets/*.glb');
  await page.getByRole('button', { name: 'ลองใหม่' }).click();
  await expect(page.locator('[data-scene-state="ready"]')).toBeVisible({ timeout: 45_000 });
});
