const DynamoDBAdapter = require('../adapaters/DynamodbAdapter')
const InfobipService = require('../services/InfobipService')
const { unmarshall } = require('@aws-sdk/util-dynamodb')
const SMS = require('../entities/SMSEntity')

module.exports = class SMSService {
  constructor(dynamoDBAdapter) {
    this.dynamoDBAdapter = dynamoDBAdapter || new DynamoDBAdapter()
    this.tableName = 'ch-message'
    this.infobipService = new InfobipService()
  }

  async createOrUpdateEntity(messageObject) {
    let messageEntity
    try {
      messageEntity = new SMS(messageObject)
      await this.dynamoDBAdapter.createOrUpdateItem(this.tableName, messageEntity)
      return messageEntity
    } catch (error) {
      throw new Error(error.message)
    }
  }

  async getById(id) {
    try {
      const response = await this.dynamoDBAdapter.queryByPK(this.tableName, { id: id })
      if (response.Item) {
        const { Item } = response
        const smsObject = unmarshall(Item)
        return new SMS(smsObject)
      } else {
        return null;
      }
    } catch (error) {
      throw new Error(`Failed to query DynamoDB item sms: ${error.message}`)
    }
  }

  async updateStatusMessage(messageId, status) {
    let messageEntity = await this.getById(messageId)
    messageEntity.status = status
    messageEntity.updatedAt = new Date().toISOString()
    await this.dynamoDBAdapter.createOrUpdateItem(this.tableName, messageEntity)
    return messageEntity
  }

  async updateMessageIdOperator(messageId, messageIdOperator) {
    let messageEntity = await this.getById(messageId)
    messageEntity.messageIdOperator = messageIdOperator
    messageEntity.updatedAt = new Date().toISOString()
    await this.dynamoDBAdapter.createOrUpdateItem(this.tableName, messageEntity)
    return messageEntity
  }
}
