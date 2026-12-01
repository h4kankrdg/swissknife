// Browsers slow down a hidden page's timers, but not a worker's. This keeps a
// sender's link working while they share it from another tab.
setInterval(() => postMessage(null), 1000)
