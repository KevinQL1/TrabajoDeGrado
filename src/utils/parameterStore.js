const { SSMClient, PutParameterCommand, GetParameterCommand } = require('@aws-sdk/client-ssm')
const { logger } = require('../utils/logger')

const ssmClient = new SSMClient()

const putParameter = async ({ name, value }) => {
  try {
    const command = new PutParameterCommand({
      Name: name,
      Value: value,
      DataType: 'text',
      Tier: 'Intelligent-Tiering',
      Type: 'SecureString',
      Overwrite: true
    })

    await ssmClient.send(command)
    return true
  } catch (err) {
    logger.error(`Error creating a new parameter on SSM: ${err.message}`)
    return false
  }
}

const getParameter = async ({ name, withDecryption = true }) => {
  try {
    const command = new GetParameterCommand({
      Name: name,
      WithDecryption: withDecryption
    })

    const response = await ssmClient.send(command)

    return response.Parameter.Value
  } catch (err) {
    throw new Error(`Error getting parameter from SSM: ${err.message}`)
  }
}

module.exports = {
  putParameter,
  getParameter
}
