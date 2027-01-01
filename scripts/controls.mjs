// Shared user-level navigation for the camera operator and browser tours.
// All actions resolve to a visible control or its advertised shortcut.
export function controlDriver(page, touch = false) {
  const button = (id) => page.locator('[data-act="' + id + '"]:visible').first()
  const hit = async (id) => {
    const el = button(id)
    return touch ? el.tap() : el.click()
  }
  const act = async (id) => {
    if (await button(id).isVisible()) return hit(id)
    if (!(await page.locator('.or-home').count())) return hit(id)
    if (id === 'lens:reset') return page.keyboard.press('r')
    if (id === 'lens:in') return page.keyboard.press('=')
    if (id === 'lens:out') return page.keyboard.press('-')
    if (id === 'lens:cut') return page.keyboard.press('1')
    if (id === 'lens:plan') id = 'lens:depart'
    if (id.startsWith('choose:') || id.startsWith('area:')) {
      if (!(await page.locator('.or-home[data-map=plan]').count())) await act('lens:depart')
      await page.locator('.or-home[data-map=plan][data-ready] .or-port').first().waitFor()
    }
    if (id.startsWith('tour:')) await act('tours')
    if (
      [
        'tours',
        'letter',
        'settings',
        'sound',
        'guide',
        'resume',
        'all',
        'lens:surface',
        'lens:depart'
      ].includes(id) &&
      !(await button(id).isVisible())
    ) {
      if (await page.locator('.or-home[data-map=plan]').count()) {
        if (id === 'lens:depart') return
        await page.keyboard.press('1')
      }
      if (!(await page.locator('.or-home[data-menu]').count())) await hit('lens:menu')
    }
    return hit(id)
  }
  return { act, button }
}
