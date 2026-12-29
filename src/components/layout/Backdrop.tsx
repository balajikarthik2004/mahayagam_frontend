/** The night sky behind the whole page. The order matters: the later layers stand in front of the earlier ones. */
export function Backdrop() {
  return (
    <>
      <div id="predawn" aria-hidden="true" />
      <div id="dawnsky" aria-hidden="true" />
      <canvas id="sky" aria-hidden="true" />
      <div id="aura" aria-hidden="true" />
      <canvas id="moon" aria-hidden="true" />
    </>
  )
}
