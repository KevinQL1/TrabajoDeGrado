const InfobipService = require('../../common/services/InfobipService')
const ConnectionService = require('../../common/services/ConnectionService')
const httpResponse = require('../../utils/httpResponse')
const { logger } = require('../../utils/logger')

const INFOBIP_OPERATOR = 'infobip'
const API_KEY = 'apikey'
const ENDPOINT_KEY = 'endpoint'
const SENDER_KEY = 'sender'
const SHORTENURL_KEY = 'shortenUrl'
const TRANSLITERATION_KEY = 'transliteration'

const infobipService = new InfobipService()
const connectionService = new ConnectionService()

const handler = async (event) => {
  try {
    const body = JSON.parse(event.body)
    const { userId, connectionId, channelId } = body

    if (!userId) {
      return httpResponse.badRequest(new Error('The userId must be present in the body'))(
        event.requestContext.path
      )
    }

    const connection = await connectionService.getEntity(connectionId, userId)
    if (connection.operatorId.toLowerCase() !== INFOBIP_OPERATOR) {
      logger.error(
        `The connection operator is different than infobip: ${connection.operatorId}`
      )
      return httpResponse.badRequest(
        new Error('The connection operator is different than infobip')
      )(event.requestContext.path)
    } else if (connection.channelId.toLowerCase() !== channelId) {
      logger.error(
        `The connection channel ${connection.channelId} is different from: ${channelId}`
      )
      return httpResponse.badRequest(
        new Error(`The connection channel ${connection.channelId} is different from: ${channelId}`)
      )(event.requestContext.path)
    }

    const savedInfobip = await infobipService.getByConnectionId(connection.id)
    if (savedInfobip) {
      return httpResponse.badRequest(
        new Error(
          'The infobip operator for this connection already exists, if you want to update the information, send a PUT request to /infobip/{connectionId}'
        )
      )(event.requestContext.path)
    }

    const alphanumericRegex = /^[A-Za-z0-9]{3,11}$/
    const numericRegex = /^\d{3,15}$/
    const shortCodeRegex = /^\d{4,6}$/

    const sender = body[SENDER_KEY];

    if (!(alphanumericRegex.test(sender) || numericRegex.test(sender) || shortCodeRegex.test(sender))) {
      logger.error(`The sender field does not meet the requirements for Infobip operator: ${sender}`)
      return httpResponse.badRequest(
        new Error('The sender field does not meet the requirements for Infobip operator'))(event.requestContext.path)
    }

    if (numericRegex.test(sender)) {
      const existingSender = await infobipService.getBySenderId(sender)
      if (existingSender && existingSender.connectionId !== connection.id) {
        logger.error(
          `The numeric sender is already associated with another operator and connection: ${sender}`
        )
        return httpResponse.badRequest(
          new Error('The numeric sender is already associated with another operator and connection')
        )(event.requestContext.path)
      }
    }

    const result = await infobipService.createOrUpdate({
      connectionId: connection.id,
      userId,
      channelId,
      apikey: body[API_KEY],
      endpoint: body[ENDPOINT_KEY],
      sender: sender,
      shortenUrl: body[SHORTENURL_KEY],
      transliteration: body[TRANSLITERATION_KEY],
    })


    return httpResponse.ok(result)
  } catch (err) {
    if (err.message === 'connection entity not exists or the user is not authorized') {
      return httpResponse.badRequest(err)(event.requestContext.path)
    }

    logger.error(`Error creating Infobip operator: ${err.message}`)

    return httpResponse.serverError(err)(event.requestContext.path)
  }
}

module.exports.handler = handler
