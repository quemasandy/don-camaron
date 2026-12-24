import { expect, test } from '@playwright/test';

const PIN = process.env.KITCHEN_PIN ?? 'pin-de-pruebas-e2e';

const shot = (name: string) => `test-results/capturas/${test.info().project.name}-${name}.png`;

test('un cliente pide una canasta para su oficina y la cocina la entrega', async ({ page, browser }) => {
  // Menú
  await page.goto('/');
  await expect(page.getByRole('heading', { name: '¿Cómo quieres pedir hoy?' })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: shot('1-portada') });
  await page.getByRole('link', { name: 'Elegir Canasta Oficina' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Canasta Oficina' })).toBeVisible();
  await page.getByLabel('Patacón').check();
  await page.getByLabel('Maracuyá picante').check();
  await page.screenshot({ path: shot('2-producto'), fullPage: true });
  await page.getByRole('button', { name: /Agregar por/ }).click();
  await expect(page.getByRole('status')).toContainText('Agregaste Canasta Oficina');

  // Carrito y checkout a oficina
  await page.goto('/carrito');
  await page.getByRole('button', { name: 'Continuar con la entrega' }).click();
  await page.getByLabel('Zona').selectOption('norte');
  await page.getByLabel('Empresa o edificio').fill('Edificio de pruebas');
  await page.getByLabel('Piso y oficina (opcional)').fill('Piso 8, oficina 803');
  await page.getByLabel('Dirección').fill('Av. Amazonas y Av. Naciones Unidas');
  await page.getByLabel('Referencia').fill('Torre de vidrio frente al parque');
  await page.getByLabel('Pueden dejarlo en recepción').check();
  await page.getByLabel('Tu nombre').fill('Ana Prueba');
  await page.getByLabel('Celular').fill('0991234567');
  await page.screenshot({ path: shot('3-checkout'), fullPage: true });
  await page.getByRole('button', { name: /Hacer pedido por/ }).click();

  // Seguimiento
  await expect(page.getByRole('heading', { name: /Gracias, Ana/ })).toBeVisible();
  const code = (await page.locator('.code-line strong').textContent())!.trim();
  expect(code).toMatch(/^DC-/);
  await page.screenshot({ path: shot('4-seguimiento'), fullPage: true });

  // Cocina, en otra pestaña
  const kitchen = await (await browser.newContext()).newPage();
  await kitchen.goto('/cocina');
  await kitchen.getByLabel('PIN de cocina').fill(PIN);
  await kitchen.getByRole('button', { name: 'Entrar' }).click();
  const ticket = kitchen.getByRole('article', { name: `Pedido ${code}` });
  await expect(ticket).toContainText('Edificio de pruebas');
  await kitchen.screenshot({ path: shot('5-cocina'), fullPage: true });
  await ticket.getByRole('button', { name: 'Empezar a cocinar' }).click();
  await ticket.getByRole('button', { name: 'Salió a entregar' }).click();
  await ticket.getByRole('button', { name: 'Marcar entregado' }).click();

  // El cliente ve el cambio sin recargar (la página consulta cada 5 segundos)
  await expect(page.getByText('Entregado. ¡Buen provecho!')).toBeVisible({ timeout: 15_000 });
  await page.screenshot({ path: shot('6-entregado'), fullPage: true });
});
