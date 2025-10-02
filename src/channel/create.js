const ChannelService = require('../common/services/ChannelService')
const httpResponse = require('../utils/httpResponse')
const { logger } = require('../utils/logger')

const createChannel = async (event) => {
  try {
    const channelService = new ChannelService()
    const res = await channelService.createEntity(JSON.parse(event.body))

    logger.info('channel created')

    return httpResponse.ok(res)
  } catch (error) {
    logger.error(`Error creating channel: ${error.message}`)
    return httpResponse.badRequest(error)(event.requestContext.path)
  }
}

const handler = (event) => {
  return createChannel(event);
}

module.exports.handler = handler
