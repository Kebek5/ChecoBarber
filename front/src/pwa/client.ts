import { SYNC_TAG, enqueue } from './outbox'

const ICON = '/icons/icon-192.webp'

type SyncRegistration = ServiceWorkerRegistration & {
   sync?: { register(tag: string): Promise<void> }
}

// `serviceWorker.ready` nunca resuelve si no hay SW registrado (por ejemplo en desarrollo),
// por eso se limita la espera.
async function getRegistration(timeoutMs = 1500): Promise<SyncRegistration | undefined> {
   if (!('serviceWorker' in navigator)) return undefined
   return Promise.race([
      navigator.serviceWorker.ready as Promise<SyncRegistration>,
      new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), timeoutMs)),
   ])
}

/** ¿El error se debe a falta de conexión? (paymentsApi lanza status 0 si el fetch falla) */
export function isOfflineError(err: unknown): boolean {
   return (
      !navigator.onLine ||
      err instanceof TypeError ||
      (err as { status?: number } | null)?.status === 0
   )
}

/** Guarda una petición para enviarla cuando vuelva la red (Background Sync). */
export async function queueRequest(url: string, method: 'POST' | 'PUT', payload: unknown): Promise<void> {
   await enqueue({ url, method, body: JSON.stringify(payload) })
   const reg = await getRegistration()
   await reg?.sync?.register(SYNC_TAG).catch(() => {})
}

async function flushQueue(): Promise<void> {
   const reg = await getRegistration()
   reg?.active?.postMessage({ type: 'FLUSH_OUTBOX' })
}

/**
 * Pide al SW guardar todas las categorías y productos para verlos sin conexión.
 * Sin `force`, el SW decide si ya toca (cada 6 horas, tras un despliegue o si quedó incompleto).
 */
export async function requestCatalogDownload(force = false): Promise<void> {
   // En la primera visita el SW tarda en activarse: se espera más
   const reg = await getRegistration(15000)
   reg?.active?.postMessage({
      type: 'PRECACHE_CATALOG',
      force,
      lang: document.documentElement.lang === 'en' ? 'en' : 'es',
   })
}

/** Pregunta al SW cuántas páginas hay guardadas y en qué estado está la descarga. */
export async function requestCatalogStatus(): Promise<void> {
   const reg = await getRegistration(15000)
   reg?.active?.postMessage({ type: 'PRECACHE_STATUS' })
}

/** Notificación del sistema mostrada por el Service Worker (si hay permiso). */
export async function showLocalNotification(
   title: string,
   options: NotificationOptions & { url?: string } = {}
): Promise<boolean> {
   if (!('Notification' in window) || Notification.permission !== 'granted') return false
   const reg = await getRegistration()
   if (!reg) return false
   const { url, ...rest } = options
   await reg.showNotification(title, { icon: ICON, badge: ICON, data: { url: url ?? '/' }, ...rest })
   return true
}

/**
 * Safari y Firefox no tienen Background Sync: al volver la red (o al abrir la página)
 * se le pide al SW que vacíe la cola. También se mantiene al día el catálogo sin conexión.
 */
export function initPwaClient(): void {
   if (!('serviceWorker' in navigator)) return

   const refreshCatalog = () => {
      if (navigator.onLine) requestCatalogDownload()
   }

   window.addEventListener('online', () => {
      flushQueue()
      refreshCatalog()
   })

   // En el celular la app pasa a segundo plano: al volver se retoma una descarga incompleta
   document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') refreshCatalog()
   })

   // Un Service Worker nuevo acaba de tomar el control: se le pide el catálogo
   navigator.serviceWorker.addEventListener('controllerchange', refreshCatalog)

   if (navigator.onLine) {
      flushQueue()
      // Cuando el navegador está libre, para no competir con la carga de la página
      if ('requestIdleCallback' in window) {
         window.requestIdleCallback(refreshCatalog, { timeout: 8000 })
      } else {
         setTimeout(refreshCatalog, 4000)
      }
   }
}