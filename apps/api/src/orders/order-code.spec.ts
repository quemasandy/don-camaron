import { newOrderCode } from './order-code.js';

describe('newOrderCode', () => {
  it('genera códigos legibles y distintos', () => {
    const codes = new Set(Array.from({ length: 500 }, newOrderCode));
    expect(codes.size).toBe(500);
    for (const c of codes) expect(c).toMatch(/^DC-[2-9A-HJKMNP-Z]{8}$/);
  });
});
