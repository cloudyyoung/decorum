/** Pages from first to last. Moving down the list slides forward, moving up slides back. */
const PAGE_ORDER = [/^\/$/, /^\/(create|join)$/, /\/lobby$/, /\/setup$/, /\/conditions$/]

const pageIndex = (pathname: string) => PAGE_ORDER.findIndex((page) => page.test(pathname))

/** Tells the page transition styles in index.css which way to slide. */
export const setTransitionDirection = (from: string, to: string) => {
  document.documentElement.dataset.direction = pageIndex(to) < pageIndex(from) ? "back" : "forward"
}
