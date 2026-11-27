// Portfolio images and videos are shot at one fixed moment, so what they show (the date, the holiday,
// the freed slot, the countdowns) always matches the captions and alt texts: Thanksgiving, Thursday
// 26 November 2026, 15.15 in New York. The salon is closed that day, so its book opens on Friday,
// where the freed slot is. The clock keeps running from there, so animations play normally.
export const SHOT_TIME = Date.parse('2026-11-26T15:15:00-05:00');

export async function atShotTime(ctx, at = SHOT_TIME) {
  await ctx.addInitScript((target) => {
    const Real = Date;
    const shift = target - Real.now();
    class Shifted extends Real {
      constructor(...a) {
        if (a.length) super(...a);
        else super(Real.now() + shift);
      }
      static now() {
        return Real.now() + shift;
      }
    }
    globalThis.Date = Shifted;
  }, at);
}
