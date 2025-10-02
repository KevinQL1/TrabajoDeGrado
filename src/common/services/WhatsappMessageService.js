const { unmarshall } = require('@aws-sdk/util-dynamodb')
const DynamoDBAdapter = require('../adapaters/DynamodbAdapter')
const WhatsappMessage = require('../entities/WhatsappMessageEntity')
const { logger } = require('../../utils/logger')

module.exports = class WhatsappMessageService {
  constructor(dynamoDBAdapter) {
    this.dynamoDBAdapter = dynamoDBAdapter || new DynamoDBAdapter()
    this.tableName = 'ch-message'
  }

  async createOrUpdateEntity(messageObject) {
    let messageEntity
    try {
      messageEntity = new WhatsappMessage(messageObject)
      await this.dynamoDBAdapter.createOrUpdateItem(this.tableName, messageEntity)
      return messageEntity
    } catch (error) {
      throw new Error(error.message)
    }
  }

  async getById(messageId) {
    const response = await this.dynamoDBAdapter.queryByPK(this.tableName, {
      id: `${messageId}`
    })
    if (!response.Item) return null

    const responsedata = unmarshall(response.Item)
    return new WhatsappMessage(responsedata)
  }

  async updateStatusMessage(messageId, status) {
    let messageEntity = await this.getById(messageId)
    messageEntity.status = status
    messageEntity.updatedAt = new Date().toISOString()
    await this.dynamoDBAdapter.createOrUpdateItem(this.tableName, messageEntity)
    return messageEntity
  }

  async updateMessageIdOperator(messageId, messageIdOperator) {
    logger.info(`Updating message ${messageId} with messageIdOperator ${messageIdOperator}`)
    let messageEntity = await this.getById(messageId)
    logger.info(`messageEntity: ${JSON.stringify(messageEntity)}`)
    messageEntity.messageIdOperator = messageIdOperator
    messageEntity.updatedAt = new Date().toISOString()
    await this.dynamoDBAdapter.createOrUpdateItem(this.tableName, messageEntity)
    return messageEntity
  }
}
