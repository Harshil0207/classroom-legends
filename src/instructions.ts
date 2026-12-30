// One source for the setup sheet and the in-game pause menu.
export function instructions(
  i: number,
  mode: string,
  short = false,
  local = false,
) {
  switch (i) {
    case 0:
      return (
        "Drag upward about one third of the screen. Adjust until the dots turn green, then release while the teacher looks away. Three catches end play. " +
        (local
          ? "Highest score wins. "
          : short
            ? "Score 100 in three throws. "
            : mode === "Time attack"
              ? "Score 300 in 60 seconds. "
              : "Score 300 in ten throws. ") +
        (mode === "Trick shot" ? "Bounce each shot off a surface first." : "")
      );
    case 1:
      return (
        "Pull back on your eraser and release to knock rivals off. Pull off-centre for spin. " +
        (short
          ? "After ten flicks the closest to centre wins."
          : mode === "Survival"
            ? "Survive three waves."
            : mode === "Teams"
              ? "Blue and gold face red and green. Keep one teammate on the desk."
              : mode === "Best of three"
                ? "Win two rounds. A double knockout replays the round."
                : "Be the last eraser on the desk.")
      );
    case 2:
      return (
        "Place " +
        (short ? "two" : "five") +
        " tanks or choose Auto place. Tap your own page opposite an enemy tank. The fold mirrors your mark across the spine. " +
        (short
          ? "Destroy the most tanks in ten strikes total."
          : mode === "Limited ink"
            ? "Each side gets ten strikes."
            : mode === "Hidden"
              ? "Track past shots to find hidden tanks."
              : "Destroy every enemy tank.")
      );
    case 3:
      return (
        "Pull back and release. Attack in the direction of the score arrow. " +
        (mode === "Classic"
          ? "Flick any coin between the other two to go again, or shoot directly. "
          : "Hit the gold ball with your team’s coins. ") +
        (short
          ? "First goal wins. Ten scoreless flicks is a draw."
          : mode === "Penalty"
            ? "The first goal wins."
            : mode === "Best of three"
              ? "First to three goals takes the set. Win two sets."
              : "First to three goals wins.")
      );
    case 4:
      return (
        "Tap the book to turn a page. Its last digit scores runs. A zero takes a wicket. " +
        (mode === "Last over"
          ? "Chase 18 in six balls."
          : mode === "Chase"
            ? "Reach 31 before running out of balls or wickets."
            : mode === "Endless"
              ? "Score 30 before losing your last wicket, then push for a record."
              : "Call the toss, then outscore the other innings.")
      );
    case 5:
      return (
        "Swipe up or press Launch. Drag or use WASD or arrows to steer. Boost with Space or the button. " +
        (local
          ? "Highest score wins. Rings add 25 points."
          : short
            ? "Fly 48 m. Rings add 25 points."
            : mode === "Rings"
              ? "Collect 12 rings within 180 m."
              : mode === "Time trial"
                ? "Fly 180 m within 32 seconds."
                : mode === "Endless"
                  ? "Reach 350 points before crashing."
                  : "Fly 180 m. Rings add 25 points.")
      );
    default:
      return (
        "Tap a number or use the number keys. Batting? Avoid a match to score your number. Bowling? Match the batter to take a wicket. " +
        (local ? "Pass the device after each private pick. " : "") +
        (mode === "Last ball" ? "One ball per side." : "Highest total wins.")
      );
  }
}
