const { unmarshall } = require('@aws-sdk/util-dynamodb')
const DynamoDBAdapter = require('../adapaters/DynamodbAdapter')
const Channel = require('../entities/ChannelEntity')

module.exports = class SMSService {
  constructor(dynamoDBAdapter) {
    this.dynamoDBAdapter = dynamoDBAdapter || new DynamoDBAdapter()
    this.tableName = 'ch-channel'
  }

  async getEntity(channelId) {
    const response = await this.dynamoDBAdapter.queryByPK(this.tableName, { id: `${channelId}` })
    if (!response.Item) {
      throw new Error('channel entity not exists')
    }
    return new Channel(unmarshall(response.Item))
  }

  async createEntity(channelObject) {
    let channelEntity
    try {
      channelEntity = await this.getEntity(channelObject.id)
    } catch (error) {
      if (error.message === 'channel entity not exists') {
        try {
          channelEntity = new Channel(channelObject)
          await this.dynamoDBAdapter.createOrUpdateItem(this.tableName, channelEntity)
          return channelEntity
        } catch (validationError) {
          throw new Error(validationError.message)
        }
      }
    }
    if (channelEntity) {
      throw new Error('the channel already exists')
    }
    return channelEntity
  }
}
