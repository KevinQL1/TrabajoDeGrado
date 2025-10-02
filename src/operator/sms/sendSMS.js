const InfobipService = require('../../common/services/InfobipService')
const ConnectionService = require('../../common/services/ConnectionService')
const SMSService = require('../../common/services/SMSService')
const infobipAdapter = require('../../common/adapaters/InfobipAdapter')
const { logger } = require('../../utils/logger')
const httpResponse = require('../../utils/httpResponse')

const infobipService = new InfobipService()
const smsService = new SMSService()
const connectionService = new ConnectionService()

const handler = async (event) => {
    const body = JSON.parse(event.body)
    const { clientId, connectionId, message, sender } = body
    let messageResult

    try {
        logger.info(`Sending sms to ${clientId} by connection ${connectionId} in Infobip`)

        const infobipAccount = await infobipService.getByConnectionId(connectionId)
        logger.info(`Infobip account: ${JSON.stringify(infobipAccount)}`)

        const connection = await connectionService.getEntity(connectionId, infobipAccount.userId)

        const messageData = {
            connectionId: connection.id,
            origin: sender ? sender : connection.providerAccountId,
            destination: clientId,
            direction: 'OUTBOUND',
            status: { status: 'REGISTERED', channel: 'SMS' },
            channelId: connection.channelId,
            operatorId: connection.operatorId,
            type: 'SMS',
            content: message
        }

        messageResult = await smsService.createOrUpdateEntity(messageData)

        if (!infobipAccount) {
            const internalErrorStatus = { status: 'INTERNAL ERROR', channel: 'SMS', error: 'No Infobip account configured for this connection' }
            await smsService.updateStatusMessage(messageResult.id, internalErrorStatus)
            logger.error('No Infobip account configured for this connection')
            httpResponse.badRequest(new Error('No Infobip account configured for this connection'))(
                event.requestContext.path
            )
        }
        
        const responseInfobip = await infobipAdapter.sendSmsPostToInfobip(body, infobipAccount, connection.webhook)

        if (!responseInfobip) {
            const internalErrorStatus = { status: 'INTERNAL ERROR', channel: 'SMS', error: 'Error sending message to Infobip, response is empty' }
            await smsService.updateStatusMessage(messageResult.id, internalErrorStatus)
            logger.error('Error sending message to Infobip, response is empty')
            httpResponse.badRequest(new Error('Error sending message to Infobip, response is empty'))(
                event.requestContext.path
            )
        }

        if (responseInfobip.messages[0].status.groupName === 'PENDING' || responseInfobip.messages[0].status.groupName === 'DELIVERED') {
            const status = { status: responseInfobip.messages[0].status.groupName, channel: 'SMS' }
            const messageIdOperator = responseInfobip.messages[0].messageId
            await smsService.updateMessageIdOperator(messageResult.id, messageIdOperator)
            const sms = await smsService.updateStatusMessage(messageResult.id, status)
            logger.info(`message sent successfully to number: ${clientId}`)
            return httpResponse.ok(sms)
        } else {
            const errorStatus = { staus: responseInfobip.messages[0].status.groupName, channel: 'SMS', error: responseInfobip.messages[0].status.description }
            const messageIdOperator = responseInfobip.messages[0].messageId
            await smsService.updateMessageIdOperator(messageResult.id, messageIdOperator)
            await smsService.updateStatusMessage(messageResult.id, errorStatus);
            logger.error(`Error sending SMS: ${responseInfobip.messages[0].status.description}`);
            httpResponse.badRequest(new Error(`Error sending SMS: ${responseInfobip.messages[0].status.description}`))(
                event.requestContext.path
            )
        }
    } catch (error) {
        logger.error(error)
        return httpResponse.serverError(error)(event.requestContext.path)
    }
}

module.exports.handler = handler
