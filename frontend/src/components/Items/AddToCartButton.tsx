import { Button, Input, Flex, Text } from "@chakra-ui/react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ShoppingCart } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import type { ItemPublic } from "@/client"
import { addToCart } from "@/services/cartService"

export function AddToCartButton({ item }: { item: ItemPublic }) {
  const [quantity, setQuantity] = useState("1")
  const queryClient = useQueryClient()

  const prices: Record<string, number> = {
    laptop: 999.99,
    keyboard: 49.99,
    mouse: 24.99,
  }

  const unitPrice = prices[item.title.toLowerCase().trim()] ?? 25

  const validQuantity =
    Number.isInteger(Number(quantity)) &&
    Number(quantity) >= 1

  const addMutation = useMutation({
    mutationFn: () =>
      addToCart(
        item.id,
        item.title,
        unitPrice,
        Number(quantity),
      ),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["shoppingCart"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["cartItems"],
        }),
      ])

      toast.success(`${item.title} added to cart!`)
      setQuantity("1")
    },

    onError: () => {
      toast.error("Failed to add item to cart")
    },
  })

  return (
    <Flex align="center" gap={2}>
      <Text fontWeight="medium">
        ${unitPrice.toFixed(2)}
      </Text>

      <Input
        type="number"
        min={1}
        step={1}
        width="70px"
        size="sm"
        aria-label="Quantity"
        value={quantity}
        disabled={addMutation.isPending}
        onChange={(e) => setQuantity(e.target.value)}
      />

      <Button
        colorPalette="teal"
        size="sm"
        loading={addMutation.isPending}
        disabled={!validQuantity}
        onClick={() => addMutation.mutate()}
      >
        <ShoppingCart size={16} />
        Add to Cart
      </Button>
    </Flex>
  )
}