import { test, expect } from '@playwright/test';

test('muestra error al intentar iniciar sesión con un usuario incorrecto', async ({ page }) => {
  await page.goto('/cuenta/acceso');

    await page.getByTestId("cuenta-acceso-email").fill("notiene@ejemplo.com");
    await page.getByTestId("cuenta-acceso-password").fill("password2026!");
    await page.getByTestId("cuenta-acceso-submit").click();

  await expect(page.getByTestId("cuenta-acceso-error").getByText(/Email o contraseña incorrectos/i)).toBeVisible({ timeout: 15000 });
});

test('registro usuario con email ya registrado', async ({ page }) => {
  await page.goto('/registro');

    await page.getByTestId("register-name").fill("Danna Gallego");
    await page.getByTestId("register-email").fill("paolin92@hotmail.com");
    await page.getByTestId("register-password").fill("password2026!");
    await page.getByTestId("register-age").fill("18");
    await page.getByTestId("register-submit").click();

  await page.waitForTimeout(1500);
  await expect(page.getByTestId("register-email-error").getByText("Este email ya está registrado")).toBeVisible
});


    
