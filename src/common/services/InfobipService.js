const { unmarshall } = require('@aws-sdk/util-dynamodb')
const DynamoDBAdapter = require('../../common/adapaters/DynamodbAdapter')
const Infobip = require('../../common/entities/InfobipEntity')
const parameterStore = require('../../utils/parameterStore')

module.exports = class InfobipService {
  constructor(dynamoDBAdapter) {
    this.dynamoDBAdapter = dynamoDBAdapter || new DynamoDBAdapter()
    this.tableName = 'ch-infobip'
  }

  async createOrUpdate(infobip) {
    const paramName = `/channel-hub/infobip/apikey/${infobip.connectionId}`
    const created = await parameterStore.putParameter({ name: paramName, value: infobip.apikey })
    if (!created) throw new Error('Creation of infobip apikey parameter failed')

    const infobipCopy = { ...infobip }
    infobipCopy.apikey = paramName
    const myInfobip = new Infobip(infobipCopy)
    await this.dynamoDBAdapter.createOrUpdateItem(this.tableName, myInfobip)
    return myInfobip
  }

  async getByConnectionId(connectionId) {
    const response = await this.dynamoDBAdapter.queryByPK(this.tableName, {
      connectionId: `${connectionId}`
    })
    if (!response.Item) return null
    const unmarshallData = unmarshall(response.Item)
    const apiKey = await parameterStore.getParameter({ name: unmarshallData.apikey })
    return new Infobip({ ...unmarshallData, apikey: apiKey })
  }

  async normalizedContentSendInfobip(content) {
    let contentMessage = {}
    const { type } = content

    if (type === 'text') {
      const { text } = content
      contentMessage = { text: text }

    }

    return contentMessage
  }

  async getBySenderId(senderId) {
    const response = await this.dynamoDBAdapter.queryByAttribute(this.tableName, {
      sender: `${senderId}`
    })
    if (response.length === 0) return null
    const unmarshallData = unmarshall(response[0])
    const apiKey = await parameterStore.getParameter({ name: unmarshallData.apikey })
    return new Infobip({ ...unmarshallData, apikey: apiKey })
  }
}
