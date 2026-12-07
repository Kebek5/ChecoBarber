import { describe, expect, it } from 'vitest'
import { Cart } from './Cart'

const cera = { id: '1', name: 'Cera mate', price: 180, img: 'cera.webp' }
const aceite = { id: '2', name: 'Aceite para barba', price: 250, img: 'aceite.webp' }

describe('Cart', () => {
  it('empieza vacío', () => {
    const cart = new Cart()
    expect(cart.items).toEqual([])
    expect(cart.totalItems).toBe(0)
    expect(cart.totalPrice).toBe(0)
  })

  it('agrega productos y suma la cantidad si ya estaba', () => {
    const cart = new Cart().add(cera).add(cera).add(aceite)
    expect(cart.items).toHaveLength(2)
    expect(cart.items.find((i) => i.id === '1')?.quantity).toBe(2)
    expect(cart.totalItems).toBe(3)
    expect(cart.totalPrice).toBe(180 * 2 + 250)
  })

  it('es inmutable: cada operación devuelve un carrito nuevo', () => {
    const empty = new Cart()
    const withOne = empty.add(cera)
    expect(empty.items).toHaveLength(0)
    expect(withOne).not.toBe(empty)
  })

  it('remove resta uno y quita el producto al llegar a cero', () => {
    const cart = new Cart().add(cera).add(cera)
    expect(cart.remove('1').items[0].quantity).toBe(1)
    expect(cart.remove('1').remove('1').items).toHaveLength(0)
    expect(cart.remove('no-existe')).toBe(cart)
  })

  it('delete quita el producto completo y clear vacía el carrito', () => {
    const cart = new Cart().add(cera).add(cera).add(aceite)
    expect(cart.delete('1').items.map((i) => i.id)).toEqual(['2'])
    expect(cart.clear().totalItems).toBe(0)
  })
})
