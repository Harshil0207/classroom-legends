// Cut-paper lettering on a painted school badge. Each glyph uses a 44 × 60 grid.
const letters = {
  C: "M44 6V20H29V15H16V45H29V39H44V54L37 60H7L0 53V7L7 0H37Z",
  L: "M0 0H17V45H29V37H42V60H0Z",
  A: "M0 60L9 0H35L44 60H28L27 49H17L16 60ZM19 36H25L22 13Z",
  S: "M44 7V19H28V14H16V23L38 26L44 32V53L37 60H7L0 53V41H16V46H28V37L6 34L0 28V7L7 0H37Z",
  R: "M0 0H37L44 7V31L37 37L45 60H28L21 40H16V60H0ZM16 14V27H28V14Z",
  O: "M0 8L8 0H36L44 8V52L36 60H8L0 52ZM16 15V45H28V15Z",
  M: "M0 60V0H16L23 22L30 0H46V60H32V29L23 52L14 29V60Z",
  E: "M0 0H42V14H16V23H37V36H16V46H42V60H0Z",
  G: "M0 7L7 0H37L44 7V18H29V14H16V46H29V36H23V24H44V53L37 60H7L0 53Z",
  N: "M0 0H15L29 28V0H44V60H29L15 32V60H0Z",
  D: "M0 0H34L44 10V50L34 60H0ZM16 14V46H25L29 42V18L25 14Z",
};
const glyphs = [..."CLASSROOMLEGENDS"].map((ch, i) => {
  const x = i * 49 + (i > 8 ? 27 : 0),
    y = Math.pow((i - 7.5) / 7.5, 2) * 12;
  return (
    '<path transform="translate(' +
    x +
    " " +
    y +
    ") rotate(" +
    (i - 7.5) * 0.42 +
    ')" d="' +
    letters[ch] +
    '"/>'
  );
});
export const crest = `<div class="board"><div class="logo" role="img" aria-label="Classroom Legends">
<svg viewBox="-102 -28 1010 155" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs>
<linearGradient id="saffron" x2="0" y2="1"><stop stop-color="#ffe683"/><stop offset="1" stop-color="#ffae17"/></linearGradient>
<g id="type" fill-rule="evenodd" stroke-linejoin="round">${glyphs.join("")}</g>
</defs>
<g transform="skewX(-5)">
<use href="#type" stroke="#102f2b" stroke-width="19" transform="translate(0 6)"/>
<use href="#type" stroke="#153f35" stroke-width="16"/>
<use href="#type" fill="#ae5527" transform="translate(0 5)"/>
<g fill="#fffae3" fill-rule="evenodd">${glyphs.slice(0, 9).join("")}</g><g fill="url(#saffron)" fill-rule="evenodd">${glyphs.slice(9).join("")}</g>
</g>
<g stroke="#163c34" stroke-width="6" stroke-linejoin="round">
<path fill="#ffcd42" d="M-51 4l10 21 23 1 -18 16 6 24 -21 -13 -22 12 7 -24 -17 -15 23 -1Z"/>
<path fill="#fff9df" d="M807 13L903 -15 859 55 842 35 823 49 826 24Z"/>
<path fill="#89b7c8" stroke-width="3" d="M826 24L899 -11 842 35 823 49Z"/>
</g>
<path d="M813 47Q794 106 726 85" stroke="#fffbde" stroke-width="4" stroke-dasharray="6 6" fill="none"/>
<path fill="#163c34" d="M101 80Q387 63 702 80L689 99 706 120Q411 107 95 120L111 98Z"/>
</svg></div><small>Seven Games. One Classroom. Endless Memories.</small></div>`;
