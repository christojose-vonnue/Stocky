export type Side = 'buy' | 'sell'

export interface Order {
  id: number
  side: Side
  price: number // limit price (for market orders this is unused)
  qty: number   // quantity still unfilled
}

export interface Trade {
  id: number
  price: number
  qty: number
  buyOrderId: number
  sellOrderId: number
}