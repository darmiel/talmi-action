import * as core from '@actions/core'
import {
  ErrorResponse,
  INPUT_AUDIENCE_KEY,
  INPUT_SERVER_KEY,
  OUTPUT_TOKEN_KEY,
  STATE_REVOCATION_TOKEN_KEY,
  STATE_TOKEN_KEY
} from './constants.js'

// small helper since local-action does not implement OIDC
async function getIDToken(audience: string): Promise<string> {
  if (process.env.ENVIRONMENT === 'development') {
    // local-action does not implement OIDC, so we return a stub value
    return process.env.STUB_TOKEN || 'stub-token'
  }
  return await core.getIDToken(audience)
}

type IssueResult = {
  value: string
  expires_at: string
  revocation_token?: string
}

export async function run(): Promise<void> {
  try {
    const server = core.getInput(INPUT_SERVER_KEY, { required: true })
    const audience = core.getInput(INPUT_AUDIENCE_KEY, { required: true })

    const token = await getIDToken(audience)
    core.info(`Acquired ID Token: ${token}`)

    core.info(`Requesting ${server} to mint token...`)
    const result = await fetch(`${server}/v1/token/issue`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    if (!result.ok) {
      // the error should still be parsable
      try {
        const errorData = (await result.json()) as ErrorResponse

        const error = errorData.error || 'unknown_error'
        const correlation = errorData.correlation_id || 'unknown_correlation_id'

        core.error(
          `Error fetching token: ${error} (correlation_id: ${correlation})`
        )
      } catch {
        core.error('Failed to parse error response')
      }

      core.setFailed(
        `Failed to fetch token: ${result.status} ${result.statusText}`
      )
      return
    }

    const correlationID =
      result.headers.get('X-Correlation-ID') || 'unknown_correlation_id'

    const data = (await result.json()) as IssueResult
    core.setOutput(OUTPUT_TOKEN_KEY, data.value)
    core.saveState(STATE_TOKEN_KEY, data.value)
    core.setSecret(data.value)

    if (data.revocation_token) {
      core.info(
        `This token supports revocation and will be revoked when the job completes.`
      )
      core.saveState(STATE_REVOCATION_TOKEN_KEY, data.revocation_token)
      core.setSecret(data.revocation_token)
    }

    core.info(
      `Successfully retrieved token (correlation: ${correlationID}), expires at ${data.expires_at}`
    )
  } catch (error) {
    if (error instanceof Error) {
      core.setFailed(error.message)
    }
  }
}

run()
