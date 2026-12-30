/** Centralised timeouts (ms). Never hard-code waits in tests or pages. */
export const Timeouts = Object.freeze({
  TEST: 60_000,
  EXPECT: 10_000,
  ACTION: 15_000,
  NAVIGATION: 30_000,
  API_REQUEST: 20_000,
});
