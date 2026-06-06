import * as echarts from 'echarts/core'
import { TreemapChart, CustomChart } from 'echarts/charts'
import { TooltipComponent, GridComponent, MarkLineComponent, MarkPointComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([
  TreemapChart, CustomChart,
  TooltipComponent, GridComponent, MarkLineComponent, MarkPointComponent,
  CanvasRenderer,
])
export { echarts }
