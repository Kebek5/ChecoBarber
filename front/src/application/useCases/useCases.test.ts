import { describe, expect, it, vi } from 'vitest'
import type { CartItem } from '@/domain/cart/CartItem'
import type { Order, OrderConfirmation } from '@/domain/order/Order'
import type { OrderGateway } from '@/application/ports/OrderGateway'
import { AddItemToCart } from './AddItemToCart'
import { PlaceOrder } from './PlaceOrder'

describe('AddItemToCart', () => {
  it('lee el carrito guardado, agrega el producto y lo vuelve a guardar', () => {
    let saved: CartItem[] = [{ id: '1', name: 'Cera', price: 180, img: '', quantity: 1 }]
    const storage = { load: () => saved, save: (items: CartItem[]) => (saved = items) }

    new AddItemToCart(storage).execute({ id: '1', name: 'Cera', price: 180, img: '' })
    expect(saved[0].quantity).toBe(2)
  })
})

describe('PlaceOrder', () => {
  const confirmation = { id: '10', reference: 'CB-1' } as OrderConfirmation
  const gateway = (): OrderGateway => ({
    place: vi.fn().mockResolvedValue(confirmation),
    listMine: vi.fn(),
  })
  const order = (over: Partial<Order> = {}): Order => ({
    customer: { id: '5' } as Order['customer'],
    lines: [{ productId: '1', amount: 2 }],
    paymentMethod: 'MERCADOPAGO',
    deliveryType: 'SHIPPING',
    address: 'Av. Siempre Viva 123',
    ...over,
  })

  it('envía un pedido válido al gateway', async () => {
    const orders = gateway()
    await expect(new PlaceOrder(orders).execute('token', order())).resolves.toBe(confirmation)
    expect(orders.place).toHaveBeenCalledWith('token', order())
  })

  it.each([
    ['sin sesión', '', order(), /iniciar sesi/],
    ['sin productos', 'token', order({ lines: [] }), /al menos un producto/],
    ['cantidad inválida', 'token', order({ lines: [{ productId: '1', amount: 0 }] }), /cantidad/],
    ['envío sin dirección', 'token', order({ address: '  ' }), /direcci/],
    ['efectivo con envío', 'token', order({ paymentMethod: 'CASH' }), /recoger en tienda/],
  ])('rechaza el pedido %s', async (_name, token, invalid, message) => {
    const orders = gateway()
    await expect(new PlaceOrder(orders).execute(token, invalid)).rejects.toThrow(message)
    expect(orders.place).not.toHaveBeenCalled()
  })

  it('permite efectivo al recoger en tienda', async () => {
    const orders = gateway()
    const pickup = order({ paymentMethod: 'CASH', deliveryType: 'PICKUP', address: undefined })
    await expect(new PlaceOrder(orders).execute('token', pickup)).resolves.toBe(confirmation)
  })
})
