import * as core from '@actions/core'

async function run(): Promise<void> {
  try {
    core.setOutput('hello', 'world')
    core.info("Exported output 'hello' with value 'world'")

    const greetWho = core.getInput('name', { required: true })
    core.saveState('name', greetWho)
    core.info(`Saved state 'name' with value '${greetWho}'`)
  } catch (error) {
    // Fail the workflow run if an error occurs
    if (error instanceof Error) core.setFailed(error.message)
  }
}

run()
