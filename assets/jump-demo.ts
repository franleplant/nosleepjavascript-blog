import { jump } from './jump'

const lab = document.querySelector<HTMLElement>('#jump-lab')!
const input = lab.querySelector('input')!
const output = lab.querySelector('output')!
const trace = lab.querySelector<SVGPathElement>('.trace')!
const player = lab.querySelector<SVGGElement>('.jumper')!
const button = lab.querySelector('button')!
const caption = lab.querySelector('figcaption')!
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let frame = 0

function plot(animate: boolean) {
  cancelAnimationFrame(frame)
  const gravity = input.valueAsNumber
  const arc = jump(420, gravity)
  const x = (seconds: number) => 26 + 300 * seconds
  const y = (seconds: number) => 168 - arc.height(seconds)
  const start = performance.now()
  output.value = gravity + ' px/s²'
  input.setAttribute('aria-valuetext', gravity + ' pixels per second squared')
  caption.textContent = 'Peak ' + arc.peak.toFixed(1) + ' px · Air time ' + arc.duration.toFixed(2) + ' s'
  trace.setAttribute('d', 'M26 168 Q' + x(arc.duration / 2) + ' ' + (168 - 2 * arc.peak) + ' ' + x(arc.duration) + ' 168')
  function draw(now: number) {
    const time = animate ? Math.min(arc.duration, Math.max(0, (now - start) / 1000)) : arc.duration / 2
    player.setAttribute('transform', 'translate(' + x(time) + ' ' + (y(time) + 12) + ')')
    if (animate && time < arc.duration) frame = requestAnimationFrame(draw)
  }
  draw(start)
}

input.addEventListener('input', () => plot(false))
button.addEventListener('click', () => plot(!reduced.matches))
function display() {
  button.hidden = reduced.matches
  plot(false)
  lab.hidden = false
}
reduced.addEventListener('change', display)
display()
