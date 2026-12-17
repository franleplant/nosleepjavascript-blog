export function jump(speed: number, gravity: number) {
  const duration = 2 * speed / gravity
  const peak = speed * speed / (2 * gravity)

  function height(t: number) {
    if (t <= 0 || t >= duration) return 0
    return speed * t - gravity * t * t / 2
  }

  return { duration, peak, height }
}
