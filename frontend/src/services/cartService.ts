import { ShoppingCartsService, CartItemsService } from "@/client"

export function clearCartSession() {
  localStorage.removeItem("cart_token")
  localStorage.removeItem("cart_id")
}

function getValidCartToken(): string | null {
  const token = localStorage.getItem("cart_token")

  if (!token) {
    return null
  }

  try {
    const payload = JSON.parse(
      atob(
        token.split(".")[1]
          .replace(/-/g, "+")
          .replace(/_/g, "/")
      )
    )

    if (
      typeof payload.exp !== "number" ||
      payload.exp * 1000 <= Date.now()
    ) {
      clearCartSession()
      return null
    }

    return token
  } catch {
    clearCartSession()
    return null
  }
}

export async function createCart() {
  const response =
    await ShoppingCartsService.cartsCreateShoppingCart()

  const cart = response.data

  if (!cart?.cart_token) {
    throw new Error("Shopping cart token is missing")
  }

  localStorage.setItem("cart_token", cart.cart_token)
  localStorage.setItem("cart_id", cart.cart_id)

  return cart.cart_token
}

export async function addToCart(
  itemId: string,
  description: string,
  unitPrice: number,
  quantity: number = 1,
) {
  let cartToken = getValidCartToken()

  if (!cartToken) {
    cartToken = await createCart()
  }

  const response = await CartItemsService.itemsCreateCartItem({
    headers: {
      "x-cart-token": cartToken,
    },
    body: {
      item_id: itemId,
      description: description,
      unit_price: unitPrice,
      quantity: quantity,
    },
  })

  return response.data

}
export async function getCart() {
  const cartToken = localStorage.getItem("cart_token")

  if (!cartToken) {
    return null
  }

  const response =
    await ShoppingCartsService.cartsGetShoppingCart({
      headers: {
        "x-cart-token": cartToken,
      },
    })

  return response.data
}

export async function getCartItems() {
  const cartToken = localStorage.getItem("cart_token")

  if (!cartToken) {
    return null
  }

  const response =
    await CartItemsService.itemsGetCartItems({
      headers: {
        "x-cart-token": cartToken,
      },
    })

  return response.data
}
export async function updateCartItem(
  cartItemId: string,
  quantity: number,
) {
  const cartToken = localStorage.getItem("cart_token")

  if (!cartToken) {
    throw new Error("Shopping cart token is missing")
  }

  const response =
    await CartItemsService.itemsUpdateCartItem({
      headers: {
        "x-cart-token": cartToken,
      },
      path: {
        cart_item_id: cartItemId,
      },
      body: {
        quantity: quantity,
      },
    })

  return response.data
}

export async function removeCartItem(cartItemId: string) {
  const cartToken = localStorage.getItem("cart_token")

  if (!cartToken) {
    throw new Error("Shopping cart token is missing")
  }

  const response =
    await CartItemsService.itemsDeleteCartItem({
      headers: {
        "x-cart-token": cartToken,
      },
      path: {
        cart_item_id: cartItemId,
      },
    })

  return response.data
}
export async function clearCart() {
  const cartToken = localStorage.getItem("cart_token")

  if (!cartToken) {
    return
  }

  await ShoppingCartsService.cartsDeleteShoppingCart({
    headers: {
      "x-cart-token": cartToken,
    },
  })

  localStorage.removeItem("cart_token")
  localStorage.removeItem("cart_id")
}