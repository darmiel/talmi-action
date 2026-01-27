import * as core from '@actions/core'
import {
  ErrorResponse,
  INPUT_SERVER_KEY,
  STATE_REVOCATION_TOKEN_KEY,
  STATE_TOKEN_KEY
} from './constants.js'

export async function run(): Promise<void> {
  try {
    const server = core.getInput(INPUT_SERVER_KEY, { required: true })

    const originalToken = core.getState(STATE_TOKEN_KEY)
    const revocationToken = core.getState(STATE_REVOCATION_TOKEN_KEY)

    if (!revocationToken) {
      core.info('No revocation token found, skipping cleanup.')
      return
    }

    core.info(`Requesting ${server} to revoke token...`)
    const result = await fetch(`${server}/v1/token/revoke`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${revocationToken}`,
        'X-Original-Token': `Bearer ${originalToken}`
      }
    })

    if (!result.ok) {
      try {
        const errorData = (await result.json()) as ErrorResponse

        const error = errorData.error || 'unknown_error'
        const correlation = errorData.correlation_id || 'unknown_correlation_id'

        core.error(
          `Error revoking token: ${error} (correlation_id: ${correlation})`
        )
      } catch {
        core.error('Failed to parse error response')
      }

      core.setFailed(
        `Failed to revoke token: ${result.status} ${result.statusText}`
      )
      return
    }

    const correlationID =
      result.headers.get('X-Correlation-ID') || 'unknown_correlation_id'

    core.info(`Token successfully revoked (correlation: ${correlationID}).`)
  } catch (error) {
    if (error instanceof Error) core.setFailed(error.message)
  }
}

run()
