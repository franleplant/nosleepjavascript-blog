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

document.querySelector(".lamp")?.addEventListener("click", () => theme.click())
const cat = document.querySelector(".cat")
if (cat) {
  let timeout
  cat.addEventListener("click", () => {
    clearTimeout(timeout)
    cat.classList.add("loved")
    for (const heart of cat.getAnimations({subtree: true})) heart.currentTime = 0
    timeout = setTimeout(() => cat.classList.remove("loved"), 1300)
  })
}

function shuffle() {
  const link = document.querySelector(".shuffle")
  const posts = document.querySelectorAll("#archive h3 a")
  if (!link || !posts.length) return
  link.href = posts[Math.floor(Math.random() * posts.length)].href
  link.hidden = false
}
window.addEventListener("pageshow", shuffle)

function archive(form) {
  const input = form.querySelector("input")
  const topic = form.querySelector("select")
  const count = document.querySelector("#articles-title span")
  const empty = document.querySelector("#empty")
  const list = document.querySelector("#archive")
  const rows = Array.from(list.querySelectorAll("article"), row => {
    const sections = JSON.parse(row.dataset.sections)
    const text = [row.textContent, row.dataset.keywords, ...sections.map(s => s.title)].join(" ").toLowerCase()
    return {row, text, sections, url: row.querySelector("h3 a").href, jump: row.querySelector(".section-match")}
  })
  function filter() {
    const query = input.value.toLowerCase().trim()
    const words = query.split(/\s+/)
    list.classList.toggle("filtered", Boolean(query || topic.value))
    let visible = 0
    for (const {row, text, sections, url, jump} of rows) {
      row.hidden = (topic.value && row.dataset.topic !== topic.value) || !words.every(word => text.includes(word))
      if (row.hidden) continue
      visible++
      const match = query.length >= 3 && sections.find(s => words.every(word => s.title.toLowerCase().includes(word)))
      jump.hidden = !match
      if (match) {
        jump.href = url + match.url
        jump.textContent = "Jump to " + match.title
      }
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

function copyOnClick(button, label, value) {
  const original = label.textContent
  let timeout
  button.addEventListener("click", async () => {
    clearTimeout(timeout)
    try {
      await navigator.clipboard.writeText(value())
      label.textContent = "Copied!"
    } catch {
      label.textContent = "Copy failed"
    }
    timeout = setTimeout(() => { label.textContent = original }, 1800)
  })
}

if (navigator.clipboard) {
  const share = document.querySelector(".share")
  if (share) {
    share.hidden = false
    copyOnClick(share, share.querySelector("span"), () => document.querySelector("link[rel=canonical]").href)
  }
  for (const sample of document.querySelectorAll(".sample")) {
    const copy = document.createElement("button")
    copy.type = "button"
    copy.textContent = "Copy"
    copyOnClick(copy, copy, () => sample.querySelector("code").textContent)
    sample.querySelector(".sample-bar").append(copy)
  }
}

function contents(panel) {
  const wide = matchMedia("(min-width:1170px)")
  function display() {
    panel.open = wide.matches || location.hash === "#table-of-contents"
  }
  display()
  wide.addEventListener("change", display)
  window.addEventListener("hashchange", () => {
    if (location.hash === "#table-of-contents") panel.open = true
  })
  const items = Array.from(panel.querySelectorAll("a"), link => ({
    link, heading: document.getElementById(decodeURIComponent(link.hash.slice(1)))
  })).filter(item => item.heading)
  let current
  function highlight() {
    const active = items.findLast(item => item.heading.getBoundingClientRect().top <= 130)?.link
    if (current === active) return
    current?.removeAttribute("aria-current")
    current = active
    if (!current) return
    current.setAttribute("aria-current", "location")
    if (panel.open && wide.matches) {
      const offset = current.getBoundingClientRect().top - panel.getBoundingClientRect().top
      if (offset < 0 || offset + current.offsetHeight > panel.clientHeight) {
        panel.scrollTop += offset - panel.clientHeight / 3
      }
    }
  }
  highlight()
  window.addEventListener("scroll", highlight, {passive:true})
}
const panel = document.querySelector("#table-of-contents")
if (panel) contents(panel)
