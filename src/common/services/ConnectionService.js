const { unmarshall } = require('@aws-sdk/util-dynamodb')
const crypto = require('crypto')
const KSUID = require('ksuid')
const DynamoDBAdapter = require('../adapaters/DynamodbAdapter')
const Connection = require('../entities/ConnectionEntity')

const validChannelsId = ['sms', 'whatsapp']

module.exports = class SMSService {
  constructor(dynamoDBAdapter) {
    this.dynamoDBAdapter = dynamoDBAdapter || new DynamoDBAdapter()
    this.tableName = 'ch-connections'
  }

  async getEntity(connectionId, userId) {
    const response = await this.dynamoDBAdapter.queryByPK(this.tableName, {
      id: `${connectionId}`,
      user: `${userId}`
    })

    if (!response.Item) {
      throw new Error('connection or user entity not exists')
    }
    return new Connection(unmarshall(response.Item))
  }

  async createEntity(connectionObject) {
    if (!validChannelsId.includes(connectionObject.channelId)) {
      throw new Error(`The channel id only can be one of: ${validChannelsId.join(', ')}`)
    }

    try {
      const connectionObjectCopy = connectionObject
      connectionObjectCopy.id = KSUID.fromParts(new Date().getTime(), crypto.randomBytes(16)).string
      const connectionEntity = new Connection(connectionObjectCopy)
      await this.dynamoDBAdapter.createOrUpdateItem(this.tableName, connectionEntity)
      return connectionEntity
    } catch (error) {
      throw new Error(error.message)
    }
  }
}
