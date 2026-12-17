const theme = document.querySelector(".theme")
const root = document.documentElement
function labelTheme() {
  theme.title = root.dataset.theme === "light" ? "Use dark mode" : "Use light mode"
  theme.setAttribute("aria-label", theme.title)
}
labelTheme()
theme.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light"
  try { localStorage.setItem("theme", root.dataset.theme) } catch {}
  labelTheme()
})

function archive(form) {
  const input = form.querySelector("input")
  const topic = form.querySelector("select")
  const count = document.querySelector("#articles-title span")
  const empty = document.querySelector("#empty")
  const rows = Array.from(document.querySelectorAll("#archive article"), row => ({
    row, text: [row.textContent, row.dataset.keywords].join(" ").toLowerCase()
  }))
  function filter() {
    const words = input.value.toLowerCase().trim().split(/\s+/)
    let visible = 0
    for (const {row, text} of rows) {
      row.hidden = (topic.value && row.dataset.topic !== topic.value) || !words.every(word => text.includes(word))
      if (!row.hidden) visible++
    }
    empty.hidden = visible > 0
    count.textContent = visible
    const url = new URL(location.href)
    for (const [key, value] of [["q", input.value], ["topic", topic.value]]) {
      if (value) url.searchParams.set(key, value)
      else url.searchParams.delete(key)
    }
    if (location.href !== url.href) history.replaceState(null, "", url)
  }
  const params = new URLSearchParams(location.search)
  input.value = params.get("q") || ""
  topic.value = params.get("topic") || ""
  if (topic.selectedIndex < 0) topic.selectedIndex = 0
  filter()
  form.addEventListener("input", filter)
  form.addEventListener("submit", event => {
    event.preventDefault()
    document.querySelector("#archive article:not([hidden]) a")?.focus()
  })
  empty.querySelector("button").addEventListener("click", () => {
    form.reset()
    filter()
    input.focus()
  })
  document.addEventListener("keydown", event => {
    if (event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey && !form.contains(event.target)) {
      event.preventDefault()
      input.focus()
    }
  })
}
const filters = document.querySelector(".controls")
if (filters) archive(filters)

if (navigator.clipboard) {
  for (const sample of document.querySelectorAll(".sample")) {
    const copy = document.createElement("button")
    copy.type = "button"
    copy.textContent = "Copy"
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(sample.querySelector("code").textContent)
        copy.textContent = "Copied!"
      } catch {
        copy.textContent = "Copy failed"
      }
      setTimeout(() => { copy.textContent = "Copy" }, 1800)
    })
    sample.querySelector(".sample-bar").append(copy)
  }
}
function revealHeading() {
  if (!location.hash) return
  const target = document.getElementById(decodeURIComponent(location.hash.slice(1)))
  if (target?.tagName === "DETAILS") target.open = true
}
revealHeading()
window.addEventListener("hashchange", revealHeading)
