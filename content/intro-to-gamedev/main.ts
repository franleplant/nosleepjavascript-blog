import { Application, Graphics } from 'pixi.js'
import { jump } from './jump'

const app = new Application()
await app.init({ width: 480, height: 200, background: 0x15182e })
document.body.replaceChildren(app.canvas)
app.canvas.style.maxWidth = '100%'
app.canvas.style.height = 'auto'

const floor = 180
const ground = new Graphics().rect(0, floor, 480, 2).fill(0xb5a5ff)
const player = new Graphics()
  .roundRect(-12, -24, 24, 24, 4).fill(0xffda45)
  .rect(-6, -16, 4, 6).rect(3, -16, 4, 6).fill(0x15182e)
app.stage.addChild(ground, player)
player.position.set(240, floor)

const arc = jump(420, 900)
let time = arc.duration
function launch() {
  if (time >= arc.duration) time = 0
}

app.canvas.addEventListener('pointerdown', launch)
window.addEventListener('keydown', event => {
  if (event.code === 'Space' && !event.repeat) {
    event.preventDefault()
    launch()
  }
})

app.ticker.add(ticker => {
  time += ticker.deltaMS / 1000
  player.y = floor - arc.height(time)
})
