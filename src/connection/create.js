const { logger } = require('../utils/logger')
const ConnectionService = require('../common/services/ConnectionService')
const httpResponse = require('../utils/httpResponse')

const createConnection = async (event) => {
  try {
    const connectionService = new ConnectionService()
    const res = await connectionService.createEntity(JSON.parse(event.body))

    logger.info('connection created')
    return httpResponse.ok(res)
  } catch (error) {
    logger.error(`Error creating connection: ${error.message}`)
    return httpResponse.badRequest(error)(event.requestContext.path)
  }
}

const handler = (event) => {
  return createConnection(event);
}

module.exports.handler = handler
