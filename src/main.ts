import * as core from '@actions/core'

export async function run(): Promise<void> {
  try {
    core.setOutput('hello', 'world')
    console.log("Exported output 'hello' with value 'world'")

    core.saveState('name', 'ralf')
  } catch (error) {
    // Fail the workflow run if an error occurs
    if (error instanceof Error) core.setFailed(error.message)
  }
}
