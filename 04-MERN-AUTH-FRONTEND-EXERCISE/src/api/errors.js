export const NETWORK_MESSAGE = 'Cannot reach the server. Please try again.'

export function getErrorMessage(error) {
  if (!error.response) return NETWORK_MESSAGE
  return (
    error.response.data?.message ??
    `Something went wrong (status ${error.response.status}). Please try again.`
  )
}
