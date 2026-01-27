export const INPUT_SERVER_KEY = 'server'
export const INPUT_AUDIENCE_KEY = 'audience'

export const OUTPUT_TOKEN_KEY = 'token'

export const STATE_TOKEN_KEY = 'token'
export const STATE_REVOCATION_TOKEN_KEY = 'revocation_token'

export type ErrorResponse = {
  error?: string
  correlation_id?: string
}
