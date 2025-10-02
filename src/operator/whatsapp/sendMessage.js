const InfobipService = require('../../common/services/InfobipService')
const WhatsappMessageService = require('../../common/services/WhatsappMessageService')
const ConnectionService = require('../../common/services/ConnectionService')
const infobipAdapter = require('../../common/adapaters/InfobipAdapter')
const { logger } = require('../../utils/logger')
const httpResponse = require('../../utils/httpResponse')

const infobipService = new InfobipService()
const whatsappMessageService = new WhatsappMessageService()
const connectionService = new ConnectionService()

const handler = async (event) => {
    const body = JSON.parse(event.body)
    const { clientId, connectionId, content, sender } = body
    let messageResult

    try {
        logger.info(`Sending message to ${clientId} by connection ${connectionId} in Infobip`)

        const infobipAccount = await infobipService.getByConnectionId(connectionId)
        logger.info(`infobipAccount: ${JSON.stringify(infobipAccount)}`)

        const connection = await connectionService.getEntity(connectionId, infobipAccount.userId)

        const message = {
            connectionId: connection.id,
            origin: sender ? sender : connection.providerAccountId,
            destination: clientId,
            direction: 'OUTBOUND',
            status: { status: 'REGISTERED', channel: 'WhatsApp' },
            channelId: connection.channelId,
            operatorId: connection.operatorId,
            type: 'WhatsApp',
            content: content
        }
        messageResult = await whatsappMessageService.createOrUpdateEntity(message)

        if (!infobipAccount) {
            const internalErrorStatus = { status: 'INTERNAL ERROR', channel: 'WhatsApp', error: 'The connection does not have any Infobip information associated' }
            await whatsappMessageService.updateStatusMessage(messageResult.id, internalErrorStatus)
            logger.error('The connection does not have any Infobip information associated')
            return httpResponse.notFound('The connection does not have any Infobip information associated')(
                event.requestContext.path
            )
        }

        try {
            const { type } = content

            const URL = `https://${infobipAccount.endpoint}.api.infobip.com/whatsapp/1/message/${type}`


            let contentMessage = await infobipService.normalizedContentSendInfobip(content)

            const data = {
                from: infobipAccount.sender,
                to: clientId,
                content: contentMessage,
                notifyUrl: connection.webhook
            }

            const responseInfobip = await infobipAdapter.sendPostToInfobip(
                URL,
                infobipAccount.apikey,
                data
            )

            logger.info(`responseInfobip: ${JSON.stringify(responseInfobip)}`)

            if (!responseInfobip) {
                const internalErrorStatus = { status: 'INTERNAL ERROR', channel: 'WhatsApp', error: 'Error sending message to Infobip, response is empty' }
                await whatsappMessageService.updateStatusMessage(messageResult.id, internalErrorStatus)
                logger.error('Error sending message to Infobip, response is empty')
                return httpResponse.notFound(new Error('Error sending message to Infobip, response is empty'))(
                    event.requestContext.path
                )
            }

            if (responseInfobip.status.groupName === 'PENDING' || responseInfobip.status.groupName === 'DELIVERED') {
                const status = { status: responseInfobip.status.groupName, channel: 'WhatsApp' }
                logger.info(`responseInfobip.messageId: ${responseInfobip.messageId}`)
                const messageIdOperator = responseInfobip.messageId
                await whatsappMessageService.updateMessageIdOperator(messageResult.id, messageIdOperator)
                const whatsappMessage = await whatsappMessageService.updateStatusMessage(messageResult.id, status)
                logger.info('message sent successfully to number:')
                return httpResponse.ok(whatsappMessage)
            } else {
                const errorStatus = { status: responseInfobip.status.groupName, channel: 'WhatsApp', error: responseInfobip.status.description }
                logger.info(`responseInfobip.messageId: ${responseInfobip.messageId}`)
                const messageIdOperator = responseInfobip.messageId
                await whatsappMessageService.updateMessageIdOperator(messageResult.id, messageIdOperator)
                await whatsappMessageService.updateStatusMessage(messageResult.id, errorStatus)
                logger.error(`Error sending Whatsapp: ${responseInfobip.status.description}`);
                throw new Error(`Error sending Whatsapp: ${responseInfobip.status.description}`)
            }
        } catch (err) {
            logger.error(err.message)
            if (err.message.includes('Error getting parameter from SSM')) {
                const internalErrorStatus = { status: 'INTERNAL ERROR', channel: 'WhatsApp', error: `Error getting parameter from SSM: ${err.message}` }
                await whatsappMessageService.updateStatusMessage(messageResult.id, internalErrorStatus)
                return httpResponse.notFound(err)(
                    event.requestContext.path
                )
            }
            const internalErrorStatus = { status: 'INTERNAL ERROR', channel: 'WhatsApp', error: `${err.message}` }
            await whatsappMessageService.updateStatusMessage(messageResult.id, internalErrorStatus)
            return httpResponse.badRequest(new Error(`${err.message}`))(
                event.requestContext.path
            )
        }
    } catch (err) {
        const internalErrorStatus = { status: 'INTERNAL ERROR', channel: 'WhatsApp', error: `Error sending message to ${clientId} by connection ${connectionId}: ${err.message}` }
        await whatsappMessageService.updateStatusMessage(messageResult.id, internalErrorStatus)
        logger.error(
            `Error sending message to ${clientId} by connection ${connectionId}: ${err.message}`
        )
        return httpResponse.badRequest(new Error(`${err.message}`))(
            event.requestContext.path
        )
    }
}

module.exports.handler = handler
