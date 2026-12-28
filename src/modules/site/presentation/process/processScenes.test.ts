import { gsap, ScrollTrigger } from '@shared/ui'

import {
  addStepDrawing,
  drawStepsOnScroll,
  joinDeliverables,
  pinSteps,
  raiseDeliverables,
} from './processScenes'

const SVG = 'http://www.w3.org/2000/svg'

/** The drawing of Te acompañamos: a curve and the dot that travels it. */
const curveArt = (): { art: HTMLElement; dot: SVGCircleElement } => {
  const art = document.createElement('div')
  const curve = document.createElementNS(SVG, 'path')
  curve.dataset['curve'] = ''
  Object.assign(curve, {
    getTotalLength: () => 100,
    getPointAtLength: (at: number) => ({ x: at * 2, y: 300 - at }),
  })
  const dot = document.createElementNS(SVG, 'circle')
  dot.dataset['dot'] = ''
  art.append(curve, dot)
  return { art, dot }
}

describe('processScenes', () => {
  it('moves the dot along the curve and puts it back at the end', () => {
    // Arrange
    const { art, dot } = curveArt()
    const timeline = gsap.timeline({ paused: true })

    // Act
    const putBack = addStepDrawing(timeline, art, 0)
    timeline.progress(0.5)
    const halfway = Number(dot.getAttribute('cx'))
    putBack?.()

    // Assert
    expect(halfway).toBeGreaterThan(0)
    expect(halfway).toBeLessThan(200)
    expect(dot.getAttribute('cx')).toBe('200')
    expect(dot.getAttribute('cy')).toBe('200')
  })

  it('does nothing without a stage or with a single step', () => {
    // Arrange
    const stage = document.createElement('div')
    stage.innerHTML = '<article data-step-card=""></article>'

    // Act
    const none = pinSteps(null)
    const single = pinSteps(stage)
    const phone = drawStepsOnScroll(null)
    joinDeliverables(document.createElement('div'))

    // Assert
    expect(none).toBeUndefined()
    expect(single).toBeUndefined()
    expect(phone).toBeUndefined()
    expect(stage).not.toHaveAttribute('data-pinned')
  })

  it('raises each deliverable on its node and grows the line to the next one', () => {
    // Arrange
    const root = document.createElement('div')
    root.innerHTML = [
      '<li data-deliverable=""><span data-node=""></span><span data-rail=""></span></li>',
      '<li data-deliverable=""><span data-node=""></span></li>',
    ].join('')
    document.body.append(root)
    const rail = root.querySelector('[data-rail]')
    const nodes = [...root.querySelectorAll('[data-node]')]

    // Act
    raiseDeliverables(root)

    // Assert
    expect(gsap.getTweensOf(rail)).toHaveLength(1)
    expect(nodes.map((node) => gsap.getTweensOf(node).length)).toEqual([1, 1])

    // Cleanup
    for (const trigger of ScrollTrigger.getAll()) trigger.kill()
    root.remove()
  })
})
