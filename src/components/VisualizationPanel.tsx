import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { AlgorithmSnapshot } from '../algorithms/types'
import { drawScene } from './visualization/sceneDrawer'
import './VisualizationPanel.css'

interface VisualizationPanelProps {
  snapshot: AlgorithmSnapshot
  scene: 'iterative' | 'recursive'
}

export function VisualizationPanel({ snapshot, scene }: VisualizationPanelProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const transformRef = useRef<d3.ZoomTransform>(d3.zoomIdentity)
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null)
  const needsFitRef = useRef(true)

  useEffect(() => {
    needsFitRef.current = true
  }, [scene, snapshot.l1.length, snapshot.l2.length, snapshot.result.length])

  useEffect(() => {
    const svgElement = svgRef.current
    if (!svgElement) return

    const svg = d3.select(svgElement)
    const width = svgElement.clientWidth
    const height = svgElement.clientHeight || 420

    svg.selectAll('*').remove()

    const viewport = svg.append('g').attr('class', 'viewport')
    drawScene({ root: viewport, width, height, snapshot, scene })

    const zoomBehavior =
      zoomRef.current ??
      d3
        .zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.25, 3.2])
        .on('zoom', (event) => {
          transformRef.current = event.transform
          viewport.attr('transform', event.transform.toString())
        })

    zoomRef.current = zoomBehavior
    svg.call(zoomBehavior)

    const viewportNode = viewport.node()
    if (!viewportNode || typeof viewportNode.getBBox !== 'function') {
      return
    }

    const bbox = viewportNode.getBBox()

    const shouldFit = needsFitRef.current || transformRef.current === d3.zoomIdentity
    if (shouldFit) {
      const padding = 24
      const scale = Math.min(
        (width - padding * 2) / Math.max(1, bbox.width),
        (height - padding * 2) / Math.max(1, bbox.height),
        1.25
      )
      const translateX = width / 2 - (bbox.x + bbox.width / 2) * scale
      const translateY = height / 2 - (bbox.y + bbox.height / 2) * scale
      const initialTransform = d3.zoomIdentity.translate(translateX, translateY).scale(scale)

      transformRef.current = initialTransform
      svg.call(zoomBehavior.transform, initialTransform)
      needsFitRef.current = false
    } else {
      viewport.attr('transform', transformRef.current.toString())
    }

    return () => {
      svg.on('.zoom', null)
    }
  }, [scene, snapshot])

  const resetView = () => {
    needsFitRef.current = true
    const svgElement = svgRef.current
    if (!svgElement || !zoomRef.current) return
    const svg = d3.select(svgElement)
    svg.call(zoomRef.current.transform, d3.zoomIdentity)
  }

  return (
    <section className="visualization-panel" data-testid="visualization-panel">
      <div className="viz-toolbar">
        <span>交互式画布：拖拽平移 / 滚轮缩放</span>
        <button type="button" onClick={resetView}>
          重置镜头
        </button>
      </div>
      <svg ref={svgRef} className="visualization-svg" />
    </section>
  )
}
