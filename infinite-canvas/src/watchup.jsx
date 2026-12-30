import { WatchupProvider } from "@watchupltd/react";

const apiKey = import.meta.env.VITE_WATCHUP_API_KEY;

const options = {
  flushInterval: 5000,
  maxBatchSize: 25,
  autoCapture: { errors: true, performance: true, pageViews: true },
  logging: {
    enabled: true,
    captureConsole: true,
    includeDeviceContext: true,
    minLevel: "debug",
  },
};

export default function WatchupInit({ children }) {
  // Watchup throws without a key, which would blank the page. Run unmonitored instead.
  if (!apiKey) return children;
  return (
    <WatchupProvider apiKey={apiKey} options={options}>
      {children}
    </WatchupProvider>
  );
}
