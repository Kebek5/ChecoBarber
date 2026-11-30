import type { APIRoute } from 'astro'
import { getCategories, listProducts } from '@/infrastructure/container'
import { pathFor } from '@/i18n/routes'
import { resizeImage } from '@/presentation/components/lib/image'

// Tope de productos que se guardan para uso sin conexión
const MAX_PRODUCTS = 80

const json = (body: unknown, status = 200) =>
   new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
   })

export const GET: APIRoute = async () => {
   const pages = ['/', '/carrito', '/citas', '/login', '/registro']
   const images: string[] = []

   try {
      const [categories, products] = await Promise.all([getCategories.execute(), listProducts.execute()])

      for (const c of categories) pages.push(`/categoria/${c.id}`)

      for (const p of products.slice(0, MAX_PRODUCTS)) {
         pages.push(`/producto/${p.id}`)
         // Mismos tamaños que usan la tarjeta (520) y el detalle (900)
         if (p.img) images.push(resizeImage(p.img, 520), resizeImage(p.img, 900))
      }
   } catch (err) {
      console.error('[offline-urls] No se pudo leer el catálogo', err)
      // 503: el Service Worker NO debe dar por guardado un catálogo que no pudo leer
      return json({ error: 'catalog-unavailable' }, 503)
   }

   // Cada página en español con su versión en inglés
   const withEnglish = pages.flatMap((es) => [es, pathFor(es, 'en')])

   return json({ pages: withEnglish, images })
}