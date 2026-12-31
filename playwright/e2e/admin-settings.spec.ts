import { expect, test } from '@playwright/test'

test('Admin tint and blur strengths persist after saving', async ({ page }) => {
	await page.goto('/index.php/login')
	await page.locator('#user').fill('admin')
	await page.locator('#password').fill('admin')
	await page.locator('#submit').click()

	await page.goto('/index.php/settings/admin/theming')
	const settings = page.locator('#unsplash-settings')
	await expect(settings).toBeVisible()
	const saveUrl = new URL((await settings.getAttribute('data-save'))!, page.url()).href
	const waitForSave = () => page.waitForResponse(
		response => response.url() === saveUrl && response.request().method() === 'POST',
	)

	const tintSave = waitForSave()
	await page.locator('#unsplash-style-tinting').check()
	expect((await tintSave).status()).toBe(200)

	for (const [selector, value] of [
		['#unsplash-style-color-strength', '46'],
		['#unsplash-style-blur', '9'],
	]) {
		const save = waitForSave()
		await page.locator(selector).evaluate((input, nextValue) => {
			input.value = nextValue
			input.dispatchEvent(new Event('change', { bubbles: true }))
		}, value)
		expect((await save).status()).toBe(200)
	}

	await page.reload()
	await expect(page.locator('#unsplash-style-color-strength')).toHaveValue('46')
	await expect(page.locator('#unsplash-style-blur')).toHaveValue('9')
})
