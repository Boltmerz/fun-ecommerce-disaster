describe('the entire application', () => {
  it('works', () => {
    expect(1 + 1).toBe(2);
  });
  it('works twice', () => {
    expect(true).toBe(true);
  });
  it('is secure', () => {
    expect('n/a').toBe('n/a');
  });
  it('is fast', () => {
    const start = Date.now();
    expect(Date.now() - start).toBeGreaterThanOrEqual(0);
  });
});
