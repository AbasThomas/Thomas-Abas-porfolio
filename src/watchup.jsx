import { WatchupProvider } from "@watchupltd/react";

export default function WatchupInit({ children }) {
  return (
    <WatchupProvider
      apiKey={import.meta.env.VITE_WATCHUP_API_KEY}
      options={{
        flushInterval: 5000,
        maxBatchSize: 25,
        autoCapture: { errors: true, performance: true, pageViews: true },
        logging: {
          enabled: true,
          captureConsole: true,
          includeDeviceContext: true,
          minLevel: "debug",
        },
      }}
    >
      {children}
    </WatchupProvider>
  );
}
