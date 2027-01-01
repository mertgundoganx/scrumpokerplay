/**
 * One layer of a scene, the size of the page. What moves gets a layer of its own and moves as a
 * whole: the browser then slides a finished picture, where a part moving inside a drawing would
 * have the whole drawing painted again every frame. `side`: only at the edges of a wide screen,
 * so not there at all on a phone.
 */
export function Layer({ side = false, className = '', children }: { side?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" focusable="false" className={`${side ? 'scene-side ' : ''}${className}`}>
      {children}
    </svg>
  );
}
