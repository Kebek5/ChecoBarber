import { useEffect, useState } from 'react'
import { requestCatalogDownload, requestCatalogStatus } from '@/pwa/client'
import { t, type Lang } from '@/i18n/ui'
import { Button } from '@/presentation/components/ui/button'

type State = 'idle' | 'running' | 'done' | 'partial' | 'error'

export default function OfflineStatus({ lang = 'es' }: { lang?: Lang }) {
   const [supported, setSupported] = useState(false)
   const [state, setState] = useState<State>('idle')
   const [cached, setCached] = useState(0)
   const [progress, setProgress] = useState({ done: 0, total: 0 })

   useEffect(() => {
      if (!('serviceWorker' in navigator)) return
      setSupported(true)

      const onMessage = (event: MessageEvent) => {
         const data = event.data
         if (data?.type === 'PRECACHE_PROGRESS') {
            setState(data.state)
            setProgress({ done: data.done, total: data.total })
            // Al terminar se pide el recuento real de páginas guardadas
            if (data.state === 'done' || data.state === 'partial') requestCatalogStatus()
         }
         if (data?.type === 'PRECACHE_STATUS') {
            setState(data.state)
            setCached(data.cached)
         }
      }

      navigator.serviceWorker.addEventListener('message', onMessage)
      requestCatalogStatus()
      return () => navigator.serviceWorker.removeEventListener('message', onMessage)
   }, [])

   // El contenedor siempre existe: reserva su altura (sin saltos de layout) y deja a la isla con un hijo
   // aunque todavía no se sepa si el navegador soporta Service Worker.
   return (
      <div className="flex min-h-8 flex-col items-center justify-center gap-2 text-xs">
         {supported && state === 'running' && (
            <p role="status">{t(lang, 'offlineDownloading', { done: progress.done, total: progress.total })}</p>
         )}

         {supported && state === 'done' && <p role="status">{t(lang, 'offlineReady', { n: cached })}</p>}

         {supported && state !== 'running' && state !== 'done' && (
            <>
               {(state === 'error' || state === 'partial') && <p role="status">{t(lang, 'offlineError')}</p>}
               <Button variant="outline" size="sm" onClick={() => requestCatalogDownload(true)}>
                  {t(lang, 'offlineDownload')}
               </Button>
            </>
         )}
      </div>
   )
}