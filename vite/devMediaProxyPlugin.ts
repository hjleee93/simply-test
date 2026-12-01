import type { ServerResponse } from 'node:http'
import type { Plugin } from 'vite'
import { allowedCdnUrl } from '../src/lib/mediaProxy.ts'

function sendText(res: ServerResponse, status: number, body: string) {
  res.statusCode = status
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  res.end(body)
}

/** 로컬 개발에서 결과 저장이 운영과 같이 CDN 그림을 같은 출처로 받게 한다. */
export function devMediaProxyPlugin(): Plugin {
  return {
    name: 'dev-media-proxy',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const requestUrl = new URL(req.url ?? '', 'http://localhost')
        if (requestUrl.pathname !== '/api/media') {
          next()
          return
        }

        const target = allowedCdnUrl(requestUrl.searchParams.get('url'))
        if (!target) {
          sendText(res, 400, 'bad url')
          return
        }

        try {
          const upstream = await fetch(target, { redirect: 'manual' })
          if (upstream.status >= 300 && upstream.status < 400) {
            sendText(res, 400, 'bad url')
            return
          }
          res.statusCode = upstream.status
          const type = upstream.headers.get('content-type')
          if (type) res.setHeader('Content-Type', type)
          res.setHeader('Cache-Control', 'public, max-age=86400')
          res.end(Buffer.from(await upstream.arrayBuffer()))
        } catch {
          sendText(res, 502, 'fetch failed')
        }
      })
    },
  }
}
