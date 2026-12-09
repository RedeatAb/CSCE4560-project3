import { createFileRoute } from "@tanstack/react-router"
import { ShoppingCartPage } from "@/components/ShoppingCart/ShoppingCartPage"

export const Route = createFileRoute("/_layout/cart")({
  component: ShoppingCartPage,
})