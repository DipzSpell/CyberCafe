import type { LayerId } from './ambience'
import { renderLayer } from './synth'

const worker = self as unknown as Worker

worker.onmessage = (e: MessageEvent<LayerId>) => {
  const data = renderLayer(e.data)
  worker.postMessage(data, [data.buffer])
}
