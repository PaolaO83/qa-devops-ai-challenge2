import { test, expect } from '@playwright/test';

test('muestra error al intentar iniciar sesión con un usuario incorrecto', async ({ page }) => {
  await page.goto('/registro');

  await page.getByRole('link', { name: 'Inicia sesión' }).click();

  await page.getByPlaceholder('ana@ejemplo.com').fill('usuarioincorrecto@example.com');
  await page.getByPlaceholder('Tu contraseña').fill('contraseñaerronea');

  await page.getByRole('button', { name: 'Iniciar sesión' }).click();

  await page.waitForTimeout(1500);
  await expect(page.getByText(/Email o contraseña incorrectos/i)).toBeVisible({ timeout: 10000 });
});
