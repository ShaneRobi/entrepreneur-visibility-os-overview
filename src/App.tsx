import { RouterProvider } from "react-router-dom";
import { appRouter } from "./app/router";
import { PlatformProvider } from "./context/platform-context";

export default function App() {
  return (
    <PlatformProvider>
      <RouterProvider router={appRouter} />
    </PlatformProvider>
  );
}
