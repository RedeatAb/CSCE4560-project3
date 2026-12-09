import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query"
import { createRouter, RouterProvider } from "@tanstack/react-router"
import { AxiosError } from "axios"
import { StrictMode } from "react"
import ReactDOM from "react-dom/client"
import { client } from "./client/client.gen"
import { ThemeProvider } from "./components/theme-provider"
import { Toaster } from "./components/ui/sonner"
import "./index.css"
import { routeTree } from "./routeTree.gen"
import { clearCartSession } from "./services/cartService"
import {
  ChakraProvider,
  createSystem,
  defaultConfig,
} from "@chakra-ui/react"

client.setConfig({
  baseURL: import.meta.env.VITE_API_URL ?? "",
  auth: () => localStorage.getItem("access_token") || "",
})

const handleApiError = (error: Error) => {
  if (!(error instanceof AxiosError)) {
    return
  }

  const status = error.response?.status
  const url = error.config?.url ?? ""

  const isCartRequest =
    url.includes("/shopping-carts/") ||
    url.includes("/cart-items/")

  if (status === 403 && isCartRequest) {
    clearCartSession()
    return
  }

  if (status === 401) {
    clearCartSession()
    localStorage.removeItem("access_token")
    window.location.href = "/login"
  }
}
const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: handleApiError,
  }),
  mutationCache: new MutationCache({
    onError: handleApiError,
  }),
})

const router = createRouter({ routeTree })
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}
const system = createSystem(defaultConfig, {
  preflight: false,
})
ReactDOM.createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <ChakraProvider value={system}>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
          <Toaster richColors closeButton />
        </QueryClientProvider>
      </ChakraProvider>
    </ThemeProvider>
  </StrictMode>,
)
