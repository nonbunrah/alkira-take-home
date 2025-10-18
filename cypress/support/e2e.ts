declare global {
  interface Window {
    __authTestApi?: {
      reset: () => void
      getLatestOtp: (email: string) => string | null
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    // no custom commands currently
  }
}

export {}
