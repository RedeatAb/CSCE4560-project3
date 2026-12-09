
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"
import {
  Box,
  Heading,
  Text,
  Stack,
  Flex,
  Spinner,
  Button,
} from "@chakra-ui/react"
import { Plus, Minus, Trash2 } from "lucide-react"
import { toast } from "sonner"

import {
  getCart,
  getCartItems,
  updateCartItem,
  removeCartItem,
   clearCart,
} from "@/services/cartService"



export function ShoppingCartPage() {
  const queryClient = useQueryClient()

  const cartQuery = useQuery({
    queryKey: ["shoppingCart"],
    queryFn: getCart,
    retry: false,
  })

  const itemsQuery = useQuery({
    queryKey: ["cartItems"],
    queryFn: getCartItems,
    retry: false,
  })

  const refreshCart = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["shoppingCart"],
      }),
      queryClient.invalidateQueries({
        queryKey: ["cartItems"],
      }),
    ])
  }

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      quantity,
    }: {
      id: string
      quantity: number
    }) => updateCartItem(id, quantity),

    onSuccess: async () => {
      await refreshCart()
      toast.success("Quantity updated!")
    },

    onError: () => {
      toast.error("Failed to update quantity")
    },
  })

  const removeMutation = useMutation({
    mutationFn: removeCartItem,

    onSuccess: async () => {
      await refreshCart()
      toast.success("Item removed!")
    },

    onError: () => {
      toast.error("Failed to remove item")
    },
  })

    const clearMutation = useMutation({
    mutationFn: clearCart,

    onSuccess: async () => {
      await refreshCart()
      toast.success("Shopping cart cleared!")
    },

    onError: () => {
      toast.error("Failed to clear shopping cart")
    },
  })

  const items = itemsQuery.data?.data ?? []
  const total = Number(cartQuery.data?.total ?? 0)

  const isBusy =
  updateMutation.isPending ||
  removeMutation.isPending ||
  clearMutation.isPending

  if (cartQuery.isLoading || itemsQuery.isLoading) {
    return (
      <Box p={6}>
        <Spinner />
        <Text>Loading shopping cart...</Text>
      </Box>
    )
  }

  if (cartQuery.isError || itemsQuery.isError) {
    return (
      <Box p={6}>
        <Text color="red.500">
          Failed to load shopping cart.
        </Text>
      </Box>
    )
  }

  return (
    <Box p={6}>
      <Heading size="2xl" mb={2}>
        Shopping Cart
      </Heading>

      <Text mb={6}>
        {items.length} item(s) in your cart
      </Text>

      {items.length === 0 ? (
        <Text>Your shopping cart is empty.</Text>
      ) : (
        <Stack gap={4}>
          {items.map((item) => (
            <Box
              key={item.id}
              borderWidth="1px"
              borderRadius="lg"
              p={4}
            >
              <Flex
                justify="space-between"
                align="center"
                gap={4}
                wrap="wrap"
              >
                <Box>
                  <Heading size="md">
                    {item.description || "Item"}
                  </Heading>

                  <Text>
                    Unit Price: $
                    {Number(item.unit_price).toFixed(2)}
                  </Text>
                </Box>

                <Flex align="center" gap={3}>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={
                      (item.quantity ?? 1) <= 1 || isBusy
                    }
                    onClick={() =>
                      updateMutation.mutate({
                        id: item.id,
                        quantity: (item.quantity ?? 1) - 1,
                      })
                    }
                  >
                    <Minus size={16} />
                  </Button>

                  <Text fontWeight="bold">
                    {item.quantity ?? 1}
                  </Text>

                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isBusy}
                    onClick={() =>
                      updateMutation.mutate({
                        id: item.id,
                        quantity: (item.quantity ?? 1) + 1,
                      })
                    }
                  >
                    <Plus size={16} />
                  </Button>
                </Flex>

                <Text fontWeight="bold">
                  $
                  {(
                    Number(item.unit_price) *
                    (item.quantity ?? 1)
                  ).toFixed(2)}
                </Text>

                <Button
                  colorPalette="red"
                  variant="outline"
                  size="sm"
                  disabled={isBusy}
                  onClick={() =>
                    removeMutation.mutate(item.id)
                  }
                >
                  <Trash2 size={16} />
                  Remove
                </Button>
              </Flex>
            </Box>
          ))}

                    <Box borderTopWidth="1px" pt={4}>
            <Flex justify="space-between">
              <Heading size="lg">Total</Heading>

              <Heading size="lg">
                ${total.toFixed(2)}
              </Heading>
            </Flex>
          </Box>

          <Button
            colorPalette="red"
            variant="outline"
            disabled={isBusy}
            loading={clearMutation.isPending}
            onClick={() => {
              if (window.confirm("Clear your entire shopping cart?")) {
                clearMutation.mutate()
              }
            }}
          >
            <Trash2 size={16} />
            Clear Shopping Cart
          </Button>

        </Stack>
      )}
    </Box>
  )
}