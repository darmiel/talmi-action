import * as core from '@actions/core'

export async function run(): Promise<void> {
  try {
    const name = core.getState('name')
    core.info(`cleaned up after ${name}`)
  } catch (error) {
    if (error instanceof Error) core.setFailed(error.message)
  }
}
