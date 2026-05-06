<template>
  <div ref="chartRef" class="trend-chart"></div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import { type ECharts, graphic, init, use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'

use([LineChart, GridComponent, TooltipComponent, CanvasRenderer])

const props = withDefaults(
  defineProps<{
    labels: string[]
    values: number[]
    color?: string
    unit?: string
  }>(),
  {
    color: 'var(--color-milk)',
    unit: ''
  }
)

const chartRef = ref<HTMLDivElement | null>(null)
let chart: ECharts | null = null

function renderChart() {
  if (!chartRef.value) {
    return
  }

  if (!chart) {
    chart = init(chartRef.value)
  }

  chart.setOption({
    animationDuration: 400,
    grid: {
      top: 14,
      left: 4,
      right: 4,
      bottom: 0,
      containLabel: true
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(52, 64, 84, 0.92)',
      borderWidth: 0,
      textStyle: {
        color: '#ffffff'
      },
      formatter: (params: Array<{ axisValue: string; data: number }>) => {
        const current = params[0]
        return `${current.axisValue}<br />${current.data}${props.unit}`
      }
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: props.labels,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: '#98a2b3',
        fontSize: 11
      }
    },
    yAxis: {
      type: 'value',
      splitNumber: 3,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: '#98a2b3',
        fontSize: 11
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(52, 64, 84, 0.06)'
        }
      }
    },
    series: [
      {
        data: props.values,
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 7,
        showSymbol: false,
        itemStyle: {
          color: props.color
        },
        lineStyle: {
          width: 3,
          color: props.color
        },
        areaStyle: {
          color: new graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(126, 201, 195, 0.34)' },
            { offset: 1, color: 'rgba(126, 201, 195, 0.04)' }
          ])
        }
      }
    ]
  })
}

function resizeChart() {
  chart?.resize()
}

onMounted(() => {
  renderChart()
  window.addEventListener('resize', resizeChart)
})

watch(
  () => [props.labels, props.values, props.color],
  () => {
    renderChart()
  },
  { deep: true }
)

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeChart)
  chart?.dispose()
  chart = null
})
</script>

<style scoped>
.trend-chart {
  width: 100%;
  height: 220px;
}
</style>
